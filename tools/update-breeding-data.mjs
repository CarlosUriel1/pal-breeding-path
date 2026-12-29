// Actualiza src/data/pals.json con los cruces de una versión nueva de Palworld.
// Uso: node tools/update-breeding-data.mjs <db.json> <breeding.json>
//
// Los dos archivos salen de PalCalc.Model/ en https://github.com/tylercamp/palcalc (MIT), que los
// extrae de los archivos del juego. Aquí solo se leen como JSON: no se ejecuta código descargado.
//
// - Corrige nombres, rank y prioridad, y añade el nombre en español cuando difiere del inglés.
// - Da de alta los pals que falten. Usan el icono y los elementos de su especie base hasta que
//   haya uno propio, y no pueden ser hijos salvo que una receta los produzca.
// - Compara cada pareja con el motor; donde no coincide, añade la receta especial.
// - Al final vuelve a comparar toda la tabla y no escribe nada si queda alguna diferencia.
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { createBreedingEngine } from '../src/engine/breedingRules.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PALS_PATH = path.join(ROOT, 'src', 'data', 'pals.json');

// Variantes que el juego llama igual que su especie base: sin esto no se distinguen en las listas.
const DISPLAY_NAMES = {
  ChickenPal_Gold: { en: 'Golden Chikipi', es: 'Chikipi dorado' },
  PlantSlime_Flower: { en: 'Flower Gumoss', es: 'Gumoss con flor' },
};
const GENDERS = { WILDCARD: '', MALE: 'M', FEMALE: 'F' };

const [dbPath, breedingPath] = process.argv.slice(2);
if (!dbPath || !breedingPath) {
  console.error('Uso: node tools/update-breeding-data.mjs <PalCalc.Model/db.json> <PalCalc.Model/breeding.json>');
  process.exit(1);
}

const readJson = (file) => JSON.parse(fs.readFileSync(path.resolve(file), 'utf8').replace(/^\uFEFF/, ''));
const database = readJson(dbPath);
const rows = readJson(breedingPath).Breeding;
const pals = readJson(PALS_PATH);
const byKey = new Map(Object.values(pals).map((pal) => [pal.key.toLowerCase(), pal]));
const palFor = (key) => {
  const pal = byKey.get(key.toLowerCase());
  if (!pal) throw new Error(`breeding.json menciona un pal que no está en db.json: ${key}`);
  return pal;
};

// 1) Nombres, rank, prioridad y pals nuevos.
const childKeys = new Set(rows.map((row) => row.ChildInternalName.toLowerCase()));
for (const source of database.Pals) {
  const key = source.InternalName;
  const display = DISPLAY_NAMES[key];
  const en = (display?.en || source.LocalizedNames?.en || source.Name).trim();
  const es = (display?.es || source.LocalizedNames?.['es-MX'] || source.LocalizedNames?.es || en).trim();
  let pal = byKey.get(key.toLowerCase());
  if (!pal) {
    const base = byKey.get(key.split('_')[0].toLowerCase());
    if (!base) throw new Error(`Pal nuevo sin especie base; añádelo a mano con su icono: ${key} (${en})`);
    pal = {
      id: key.toLowerCase(), key, name: en, index: source.Id.PalDexNo, suffix: source.Id.IsVariant ? 'B' : '',
      combiRank: 0, combiPriority: 0, ignoreCombi: !childKeys.has(key.toLowerCase()), isBoss: false,
      elements: base.elements, icon: base.icon, combos: [],
    };
    pals[pal.id] = pal;
    byKey.set(key.toLowerCase(), pal);
    console.log('pal nuevo:', en);
  }
  if (pal.name !== en) console.log('nombre:', pal.name, '->', en);
  if (pal.combiRank !== source.BreedingPower) console.log('rank:', en, pal.combiRank, '->', source.BreedingPower);
  pal.name = en;
  if (es !== en) pal.nameEs = es;
  else delete pal.nameEs;
  pal.combiRank = source.BreedingPower;
  pal.combiPriority = source.BreedingPowerPriority;
}

// 2) Recorre la tabla del juego en las dos asignaciones de sexo posibles.
const differences = () => {
  const engine = createBreedingEngine(pals);
  const found = [];
  for (const row of rows) {
    const a = palFor(row.Parent1InternalName);
    const b = palFor(row.Parent2InternalName);
    const child = palFor(row.ChildInternalName);
    const ga = GENDERS[row.Parent1Gender];
    const gb = GENDERS[row.Parent2Gender];
    if (ga === undefined || gb === undefined) throw new Error(`Sexo desconocido: ${JSON.stringify(row)}`);
    for (const [sexA, sexB] of [['M', 'F'], ['F', 'M']]) {
      if ((ga && ga !== sexA) || (gb && gb !== sexB)) continue;
      const current = engine.calculateChild(a, b, sexA, sexB);
      if (current?.id === child.id) continue;
      found.push({ a, b, child, ga, gb, current });
      break;
    }
  }
  return found;
};

// 3) Una diferencia es una receta especial que falta.
for (const { a, b, child, ga, gb, current } of differences()) {
  const combo = { a: a.id, b: b.id, ...(ga ? { ga } : {}), ...(gb ? { gb } : {}), child: child.id };
  for (const pal of new Set([a, b, child])) pal.combos = [...(pal.combos || []), combo];
  console.log(`receta: ${a.name} + ${b.name} -> ${child.name} (antes ${current?.name || 'nada'})`);
}

const remaining = differences();
if (remaining.length) {
  for (const { a, b, child, current } of remaining.slice(0, 20)) {
    console.error(`sin resolver: ${a.name} + ${b.name} -> ${child.name}; el motor da ${current?.name || 'nada'}`);
  }
  console.error(`${remaining.length} cruces siguen sin coincidir; no se escribió nada.`);
  process.exit(1);
}

fs.writeFileSync(PALS_PATH, JSON.stringify(pals));
console.log(`OK: ${rows.length} cruces comprobados (PalCalc ${database.Version}), ${Object.keys(pals).length} pals en src/data/pals.json`);
