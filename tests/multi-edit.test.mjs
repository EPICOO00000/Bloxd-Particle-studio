import test from 'node:test';
import assert from 'node:assert/strict';
import { createObject, createGroup, sanitizeScene } from '../js/scene.js';
import { multiEdit, replaceAppearance } from '../js/multi-edit.js';
import { generateCode } from '../js/codegen.js';

const objects = () => sanitizeScene({ objects: [
  createGroup({ id: 'g' }),
  createObject('heart', { id: 'h', parent: 'g', texture: 'glint', size: 0.2, size2: 0.4 }),
  createObject('point', { id: 'p', parent: 'g', color: '#ffffff' }),
  createObject('point', { id: 'fx', parent: 'g', preset: 'aura' }),
  createObject('point', { id: 'other', color: '#abcdef' }),
] }).objects;

test('change together: nested selections, validation, and export', () => {
  const before = objects();
  const snapshot = JSON.stringify(before);
  const r = multiEdit(before, ['g', 'h'], { field: 'color', value: '#FF1234' });
  assert.equal(r.targets, 2);
  assert.equal(r.changed, 2);
  assert.equal(r.objects.find((o) => o.id === 'h').color, '#ff1234');
  assert.equal(r.objects.find((o) => o.id === 'p').color, '#ff1234');
  assert.equal(r.objects.find((o) => o.id === 'other').color, '#abcdef');
  assert.deepEqual(r.objects.find((o) => o.id === 'fx'), before.find((o) => o.id === 'fx'));
  assert.equal(JSON.stringify(before), snapshot, 'no mutation: Undo can restore the previous scene');
  assert.ok(generateCode(r.objects).parts[0].code.includes('255, 18, 52'));
  const sized = multiEdit(before, ['g'], { field: 'size', value: 2 });
  assert.equal(sized.objects.find((o) => o.id === 'h').size2, 2);
  assert.ok(multiEdit(before, ['g'], { field: 'size', value: 'no' }).error);
  assert.ok(multiEdit(before, ['g'], { field: 'texture', value: 'unknown' }).error);
  assert.ok(multiEdit(before, ['fx'], { field: 'color', value: '#ff0000' }).error);
  assert.equal(multiEdit(before, ['g'], { field: 'texture', value: 'snowflake' }).targets, 2);
});

test('change together: time and find-and-replace preserve unrelated values', () => {
  const before = objects();
  const timed = multiEdit(before, ['g'], {field: 'start', value: 2.5});
  assert.equal(timed.objects.find(o => o.id === 'h').start, 2.5);
  assert.equal(timed.objects.find(o => o.id === 'fx').start, before.find(o => o.id === 'fx').start);
  assert.ok(multiEdit(before, ['g'], {field: 'start', value: 301}).error);
  assert.ok(multiEdit(before, ['g'], {field: 'life', value: 0}).error);
  assert.equal(multiEdit(before, ['g'], {field: 'life', value: 3}).objects.find(o => o.id === 'h').life, 3);
  const changed = replaceAppearance(before, 'texture', 'glint', 'snowflake');
  assert.ok(changed.changed > 0);
  assert.equal(changed.objects.find(o => o.id === 'fx').texture, before.find(o => o.id === 'fx').texture);
  assert.ok(replaceAppearance(before, 'texture', 'not-here', 'glint').error);
});
