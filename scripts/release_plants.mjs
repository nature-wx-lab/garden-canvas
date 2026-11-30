// Validate the changed registrations and a representative of each affected drawing family.
import assert from 'node:assert/strict';
import { CATALOG, emptyDocument, makePlant, stateAt, validateDocument } from '../site/model.js';
import { COLORS, searchCatalog } from '../site/catalog-search.js';
import { plantModel } from '../site/vegetation.js';

const scope = JSON.parse(process.argv[2]);
const changed = new Set(scope.models);
const records = Object.entries(CATALOG);
const family = info => info.appearance?.architecture || info.form;
const examples = new Map();
for (const id of changed) {
  const info = CATALOG[id];
  assert.ok(info, id);
  const key = family(info);
  if (examples.has(key) || info.form === 'unmodeled') continue;
  const candidates = records.filter(([other, plant]) =>
    !changed.has(other) && plant.form !== 'unmodeled' && family(plant) === key);
  const representative = candidates.find(([, plant]) =>
    info.appearance?.shootProfile === plant.appearance?.shootProfile) || candidates[0];
  if (representative) examples.set(key, representative[0]);
}

for (const id of new Set([...scope.copy, ...changed])) {
  const info = CATALOG[id];
  assert.ok(info, id);
  for (const field of ['care', 'growth', 'season', 'bloomText', 'bloomBasis', 'publisher', 'sourceChecked']) {
    if (info[field] !== undefined && info[field] !== null) assert.equal(typeof info[field], 'string', id + ' ' + field);
  }
  if (info.source) assert.equal(new URL(info.source).protocol, 'https:', id);
  assert.ok(info.colors.every(color => Object.hasOwn(COLORS, color)), id);
  assert.ok(searchCatalog(CATALOG, {query: info.label}).some(([found]) => found === id), id);
}

const visitedGeometry = new WeakSet();
let modelCount = 0;
for (const id of new Set([...changed, ...examples.values()])) {
  const plan = emptyDocument();
  const plant = makePlant(id, 1, 2, 2);
  plan.plans.A.plants = [plant];
  assert.deepEqual(validateDocument(plan), plan, id + ' save round trip');

  // Keep one month for each distinct state used by the same geometry and two typical size inputs.
  const months = new Map();
  for (const month of [1, 4, 6, 9, ...Array.from({length: 12}, (_, i) => i + 1)]) {
    const view = {...plan.view, month, waterDepth: 0};
    const state = stateAt(plant, view);
    const key = [state.present, state.groundDormant, state.bloom, state.flowerBuds,
      state.seedHeads, state.fruit, state.leafDensity].join('/');
    if (!months.has(key)) months.set(key, month);
  }
  for (const size of [plant, {...plant, height:plant.height * .8, leafHeight:plant.leafHeight * .8, spread:plant.spread * .8}]) {
    for (const month of months.values()) {
      const view = {...plan.view, month, waterDepth: 0};
      const model = plantModel(size, view);
      try {
        assert.equal(model.userData.plantId, size.id, id);
        const state = stateAt(size, view);
        if (size === plant && CATALOG[id].form === 'unmodeled' && state.present)
          assert.ok(model.userData.unmodeled, id + ' dimension frame');
        else if (state.present && !state.groundDormant)
          assert.ok(model.children.length, id + ' month ' + month);
        model.traverse(mesh => {
          if (mesh.instanceMatrix) assert.ok(mesh.instanceMatrix.array.every(Number.isFinite), id + ' transforms');
          if (mesh.geometry && !visitedGeometry.has(mesh.geometry)) {
            assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite), id + ' vertices');
            visitedGeometry.add(mesh.geometry);
          }
        });
      } finally {
        model.traverse(mesh => mesh.dispose?.());
      }
      modelCount++;
    }
  }
}
console.log(JSON.stringify({changed:[...changed], representatives:[...examples.values()], models:modelCount, textRecords:scope.copy.length}));
