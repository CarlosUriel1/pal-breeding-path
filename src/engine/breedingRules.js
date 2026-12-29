// Reglas de crianza de Palworld, sin datos: los recibe quien crea el motor. Lo usan la app
// (breeding.js) y tools/update-breeding-data.mjs, que lo contrasta con la tabla del juego.
//  1. Las recetas especiales (con posible restricción de sexo) tienen prioridad.
//  2. Dos pals de la misma especie producen esa misma especie, si puede nacer de un huevo.
//  3. Si no, el hijo es el pal "criable por rank" cuyo combiRank sea el más cercano a
//     floor((rankA + rankB + 1) / 2); los empates los gana el de mayor combiPriority.
const sexOk = (required, sex) => !required || required === sex;

export function createBreedingEngine(palsById) {
  const pals = Object.values(palsById);

  // Pals que pueden ser padre o madre.
  const parentPool = pals.filter(
    (p) => p.name && p.icon && !p.isBoss && p.combiRank && p.combiRank !== 9999
  );
  // De ellos, los que también pueden salir de un huevo. Quedan fuera los que el juego ignora y no
  // tienen receta: Panthalus, Astralym, Chikipi dorado y Gumoss con flor solo sirven de padres.
  const breedingPool = parentPool.filter((p) => !(p.ignoreCombi && !(p.combos || []).length));
  const breedableIds = new Set(breedingPool.map((p) => p.id));
  const parentIds = new Set(parentPool.map((p) => p.id));

  // Hijos que solo salen de recetas especiales.
  const uniqueChildren = new Set(pals.flatMap((pal) => (pal.combos || []).map((combo) => combo.child)));

  // Pals que pueden salir como hijo por la fórmula de rank.
  const rankPool = breedingPool.filter((p) => !uniqueChildren.has(p.id) && !p.ignoreCombi);

  // Tabla precalculada: childByRank[r] = hijo para un rank objetivo r.
  const maxRank = Math.max(...parentPool.map((p) => p.combiRank)) + 1;
  const childByRank = new Array(maxRank + 1);
  for (let r = 0; r <= maxRank; r++) {
    let best = null;
    let bestDiff = Infinity;
    for (const p of rankPool) {
      const diff = Math.abs(p.combiRank - r);
      if (!best || diff < bestDiff || (diff === bestDiff && p.combiPriority > best.combiPriority)) {
        best = p;
        bestDiff = diff;
      }
    }
    childByRank[r] = best;
  }

  const childWithoutRecipe = (a, b) =>
    a.id === b.id && breedableIds.has(a.id) ? a : childByRank[(a.combiRank + b.combiRank + 1) >> 1];

  // Hijo de la pareja (a ♂/♀, b ♂/♀). El sexo solo importa en recetas especiales restringidas.
  function calculateChild(a, b, sexA = 'M', sexB = 'F') {
    if (!a || !b) return null;
    for (const combo of a.combos || []) {
      if (
        (combo.a === a.id && combo.b === b.id && sexOk(combo.ga, sexA) && sexOk(combo.gb, sexB)) ||
        (combo.a === b.id && combo.b === a.id && sexOk(combo.ga, sexB) && sexOk(combo.gb, sexA))
      ) {
        return palsById[combo.child];
      }
    }
    return childWithoutRecipe(a, b);
  }

  return { breedingPool, parentPool, breedableIds, parentIds, calculateChild, childWithoutRecipe };
}

// Sexos requeridos para que (a, b) produzca childId; '' si no hay restricción.
export function requiredGenders(a, b, childId, genderA, genderB) {
  for (const combo of a.combos || []) {
    if (combo.child !== childId || (!combo.ga && !combo.gb)) continue;
    if (combo.a === a.id && combo.b === b.id && sexOk(combo.ga, genderA) && sexOk(combo.gb, genderB)) {
      return { genderA: combo.ga || '', genderB: combo.gb || '' };
    }
    if (combo.a === b.id && combo.b === a.id && sexOk(combo.ga, genderB) && sexOk(combo.gb, genderA)) {
      return { genderA: combo.gb || '', genderB: combo.ga || '' };
    }
  }
  return { genderA: '', genderB: '' };
}
