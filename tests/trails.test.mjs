import test from 'node:test';
import assert from 'node:assert/strict';
import { createObject, createGroup, sanitizeScene, computeParticles } from '../js/scene.js';
import { generateCode } from '../js/codegen.js';
import { makeTrail, MAX_TRAIL_PARTICLES } from '../js/trails.js';
import { MAX_OBJECTS } from '../js/edits.js';

const scene = (objects) => sanitizeScene({ objects }).objects;
const key = (t, pos) => ({ t, pos, rot: [0, 0, 0], scale: [1, 1, 1], ease: 'linear' });

test('particle trails follow a moving object and are ordinary exportable particles', () => {
  const objects = scene([createObject('point', { id: 'source', pos: [0, 0, 0], life: 1.2, color: '#123456', texture: 'heart', size: 0.5, keys: [key(2, [4, 0, 0])] })]);
  const before = JSON.stringify(objects);
  const result = makeTrail(objects, 'source', { spacing: 0.5, length: 1, fade: false });
  assert.equal(result.count, 4);
  assert.equal(JSON.stringify(objects), before, 'does not mutate the source scene');
  const group = result.objects.find((o) => o.id === result.id);
  const dots = result.objects.filter((o) => o.parent === group.id);
  assert.deepEqual(dots.map((o) => o.start), [0, 0.5, 1, 1.5]);
  assert.deepEqual(dots.map((o) => o.pos), [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0]]);
  assert.ok(dots.every((o) => o.shape === 'point' && o.color === '#123456' && o.texture === 'heart' && o.size === 0.5 && o.life === 0.6 && !o.fade));
  for (const dot of dots) {
    const actual = computeParticles(objects, dot.start).find((p) => p.id === 'source');
    assert.ok(actual && actual.pos.every((v, i) => Math.abs(v - dot.pos[i]) < 0.005));
  }
  const saved = scene(result.objects);
  assert.equal(saved.length, result.objects.length, 'survives scene save/load');
  const code = generateCode(saved);
  assert.ok(code.parts.length && code.particles >= 5);
  assert.ok(code.parts.some((p) => p.code.includes('18, 52, 86')));
  objects[0].pos[0] = 9;
  assert.equal(dots[0].pos[0], 0, 'trail is an independent snapshot');
});

test('particle trails follow animated parents and repeated plays', () => {
  const objects = scene([
    createGroup({ id: 'group', pos: [1, 0, 0], repeat: 2, every: 3, keys: [key(2, [5, 0, 0])] }),
    createObject('point', { id: 'source', parent: 'group', pos: [0, 1, 0], life: 1.2 }),
  ]);
  const result = makeTrail(objects, 'source', { spacing: 0.5, length: 0.5, fade: true });
  assert.equal(result.count, 8);
  const dots = result.objects.filter((o) => o.parent === result.id);
  assert.deepEqual(dots.map((o) => o.start), [0, 0.5, 1, 1.5, 3, 3.5, 4, 4.5]);
  assert.ok(dots.every((o) => o.fade && o.life === 0.3));
  for (const dot of dots) {
    const matching = computeParticles(objects, dot.start).filter((p) => p.id === 'source');
    assert.ok(matching.some((p) => p.pos.every((v, i) => Math.abs(v - dot.pos[i]) < 0.005)), `source and trail meet at ${dot.start}`);
  }
});

test('particle trails reject unsupported targets and excessive or invalid inputs', () => {
  const objects = scene([createGroup({ id: 'group' }), createObject('point', { id: 'source', life: 6 }), createObject('point', { id: 'fx', preset: 'aura' })]);
  for (const id of ['missing', 'group', 'fx']) assert.ok(makeTrail(objects, id).error);
  for (const spacing of ['', 0, 0.049, 11, Infinity, 'text']) assert.ok(makeTrail(objects, 'source', { spacing }).error);
  for (const length of ['', 0, 0.09, 31, NaN]) assert.ok(makeTrail(objects, 'source', { length }).error);
  assert.ok(makeTrail(objects, 'source', { spacing: 0.05 }).error.includes(String(MAX_TRAIL_PARTICLES)));
  const hidden = scene([createGroup({ id: 'g', hidden: true }), createObject('point', { id: 'p', parent: 'g' })]);
  assert.match(makeTrail(hidden, 'p').error, /Show/);
  const crowded = Array.from({ length: MAX_OBJECTS }, (_, i) => createObject('point', { id: `p${i}` }));
  assert.match(makeTrail(crowded, 'p0').error, /500/);
  const late = scene([createObject('point', { id: 'late', start: 299, life: 6 })]);
  assert.match(makeTrail(late, 'late', { spacing: 1 }).error, /300 seconds/);
});

test('particle trails sample velocity and gravity using the same plan as preview', () => {
  const objects = scene([createObject('point', { id: 'fly', pos: [0, 1, 0], start: 1, life: 1.2, move: [2, 0, 0], gravity: -2, repeat: 2, every: 3 })]);
  const made = makeTrail(objects, 'fly', { spacing: 0.5, length: 1 });
  assert.equal(made.count, 8);
  const dots = made.objects.filter((o) => o.parent === made.id);
  assert.deepEqual(dots.map((o) => o.start), [1, 1.5, 2, 2.5, 4, 4.5, 5, 5.5]);
  for (const dot of dots) {
    const active = computeParticles(objects, dot.start).filter((p) => p.id === 'fly');
    assert.ok(active.some((p) => p.pos.every((v, i) => Math.abs(v - dot.pos[i]) < 0.005)), `position at ${dot.start} s`);
  }
});

test('particle trails support exactly the trail limit without changing old objects', () => {
  const objects = scene([createObject('point', { id: 'p', life: 3.6 })]);
  const made = makeTrail(objects, 'p', { spacing: 0.05, length: 0.1 });
  assert.equal(made.count, MAX_TRAIL_PARTICLES);
  assert.equal(made.objects.length, MAX_TRAIL_PARTICLES + 2);
  assert.equal(made.objects.at(-1).start, 5.95);
  assert.equal(objects.length, 1);
});
