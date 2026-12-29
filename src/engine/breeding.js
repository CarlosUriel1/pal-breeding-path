// Motor de crianza de la app: reglas de breedingRules.js aplicadas a los datos de pals.json.
import palsRaw from '../data/pals.json';
import { createBreedingEngine, requiredGenders } from './breedingRules.js';

export const palsById = palsRaw;

// breedingPool: especies que pueden nacer de un huevo (objetivos válidos).
// parentPool: además, las que solo sirven de padre o madre.
export const {
  breedingPool, parentPool, breedableIds, parentIds, calculateChild, childWithoutRecipe,
} = createBreedingEngine(palsById);

// Nombre visible: solo algunos pals cambian entre idiomas; el resto usa el mismo nombre.
export const palName = (pal, language = 'es') => (language !== 'en' && pal?.nameEs) || pal?.name || '';

// Texto de búsqueda con los nombres en ambos idiomas y el número de Paldeck.
export const palSearchTerms = (pal) => {
  const number = palNumber(pal);
  return `${pal.name} ${pal.nameEs || ''} ${number} ${number.slice(1)}`;
};

export const genderMark = (g) => (g === 'M' ? ' ♂' : g === 'F' ? ' ♀' : '');

// Describe la cruza de dos ids: hijo, si es combo único y si exige géneros.
export function describeBreeding(idA, idB) {
  const a = palsById[idA];
  const b = palsById[idB];
  if (!a || !b) return null;
  for (const combo of a.combos || []) {
    const directo = combo.a === idA && combo.b === idB;
    const invertido = combo.a === idB && combo.b === idA;
    if (!directo && !invertido) continue;
    const child = palsById[combo.child];
    if (!child) continue;
    const genderRequirement =
      combo.ga || combo.gb
        ? directo
          ? { a: combo.ga || '', b: combo.gb || '' }
          : { a: combo.gb || '', b: combo.ga || '' }
        : null;
    return { child, unique: true, genderRequirement };
  }
  const child = childWithoutRecipe(a, b);
  return child ? { child, unique: false, genderRequirement: null } : null;
}

// Ruta más corta desde los pals que tienes hasta el objetivo (Dijkstra sobre nº de cruzas).
// Devuelve { score, steps, tree } o null si no hay ruta.
export function findShortestPath(ownedIds, targetId) {
  const target = palsById[targetId];
  const owned = [...new Set(ownedIds)].filter((id) => parentIds.has(id)).sort();
  const ownedSet = new Set(owned);
  if (!target || !breedableIds.has(targetId)) return null;
  if (ownedSet.has(targetId)) {
    return {
      strategy: 'already-owned',
      score: 0,
      steps: [],
      tree: buildTree(targetId, 'root', '', new Map(), ownedSet),
    };
  }
  if (owned.length < 2) return null;

  const dist = new Map();
  const cameFrom = new Map();
  for (const id of owned) {
    dist.set(id, 0);
    cameFrom.set(id, null);
  }

  const finalized = [];
  const visited = new Set();

  for (;;) {
    let current = null;
    let currentDist = Infinity;
    for (const [id, d] of dist) {
      if (!visited.has(id) && d < currentDist) {
        current = id;
        currentDist = d;
      }
    }
    if (current == null) break;
    finalized.push(current);
    visited.add(current);
    if (current === targetId) break;

    for (const other of finalized) {
      for (const [gA, gB] of [['M', 'F'], ['F', 'M']]) {
        const child = calculateChild(palsById[current], palsById[other], gA, gB);
        if (!child) continue;
        const cost = dist.get(current) + dist.get(other) + 1;
        if (!visited.has(child.id) && cost < (dist.get(child.id) ?? Infinity)) {
          const genders = requiredGenders(palsById[current], palsById[other], child.id, gA, gB);
          const step = { a: current, b: other, genderA: genders.genderA, genderB: genders.genderB };
          dist.set(child.id, cost);
          cameFrom.set(child.id, step);
        }
      }
    }
  }

  if (!visited.has(targetId)) return null;

  // Reconstruye la lista de pasos en orden de dependencia.
  const steps = [];
  const emitted = new Set();
  const emit = (id) => {
    const step = cameFrom.get(id);
    if (!step || emitted.has(id)) return;
    emitted.add(id);
    emit(step.a);
    emit(step.b);
    steps.push({ ...step, child: id });
  };
  emit(targetId);

  return {
    strategy: 'shortest',
    score: dist.get(targetId),
    steps,
    tree: buildTree(targetId, 'root', '', cameFrom, ownedSet),
  };
}

function buildTree(palId, branchKey, gender, cameFrom, ownedSet) {
  const pal = palsById[palId];
  const step = cameFrom.get(palId);
  return {
    branchKey,
    palId,
    name: pal.name,
    icon: pal.icon,
    gender,
    owned: !step && ownedSet.has(palId),
    children: step
      ? [
          buildTree(step.a, branchKey + '-a', step.genderA, cameFrom, ownedSet),
          buildTree(step.b, branchKey + '-b', step.genderB, cameFrom, ownedSet),
        ]
      : [],
  };
}

// Los pals de la colaboración con Terraria no tienen número de Paldeck (index -1 en los datos).
export const palNumber = (pal) => (pal.index > 0 ? `#${pal.index}${pal.suffix || ''}` : '');

export const palIcon = (pal) => `/pals/${pal.icon}.webp`;

// Orden del Paldeck; los que no tienen número van al final.
export const comparePals = (a, b) =>
  (a.index > 0 ? a.index : Infinity) - (b.index > 0 ? b.index : Infinity) || a.name.localeCompare(b.name);
