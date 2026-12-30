import test from 'node:test';
import assert from 'node:assert/strict';
import { createRevisions, compareRevisions, REVISION_LIMIT, REVISION_BYTES } from '../js/revisions.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), map: m }; };
test('scene history: bounded, isolated, persistent and tolerant of storage errors', () => {
  const storage = memory();
  const history = createRevisions(storage);
  for (let i = 0; i < 12; i++) assert.equal(history.save('a', { updated: i + 1, objects: [{ name: String(i) }], code: { own: String(i) }, export: { target: 'world' }, thumb: 'not saved' }), true);
  assert.equal(history.list('a').length, REVISION_LIMIT);
  assert.equal(history.list('a')[0].data.objects[0].name, '11');
  assert.equal(history.list('a')[0].data.code.own, '11');
  assert.equal(history.list('a')[0].data.export.target, 'world');
  assert.equal('thumb' in history.list('a')[0].data, false);
  assert.deepEqual(history.list('b'), []);
  assert.equal(createRevisions(storage).list('a').length, REVISION_LIMIT);
  assert.equal(history.save('a', { objects: [{ data: 'x'.repeat(REVISION_BYTES + 1) }] }), false);
  assert.equal(history.list('a').length, REVISION_LIMIT);
  const denied = createRevisions({ getItem() { throw Error('denied'); }, setItem() { throw Error('full'); } });
  assert.deepEqual(denied.list('a'), []);
  assert.equal(denied.save('a', { objects: [] }), false);
  storage.map.set('bloxd-particle-studio.revisions.b', '{broken');
  assert.deepEqual(history.list('b'), []);
});

test('scene history: a nearly full revision never erases older backups', () => {
 const storage = memory(), history = createRevisions(storage);
 assert.equal(history.save('a', {objects:[{name:'older'}]}), true);
 const huge = {objects:[{name:'x'.repeat(REVISION_BYTES - 40)}]};
 assert.equal(history.save('a', huge), false);
 assert.equal(history.list('a')[0].data.objects[0].name, 'older');
});


test('scene history: compare objects, their changed fields and scene settings', () => {
 const before = {objects:[{id:'a',name:'Wing',color:'red',open:true},{id:'b',name:'Smoke'}], code:{own:'old'}, sky:false};
 const after = {objects:[{id:'a',name:'Wing',color:'blue',open:false},{id:'c',name:'Spark'}], code:{own:'new'}, sky:true};
 const diff = compareRevisions(before, after);
 assert.deepEqual(diff.added, ['Spark']);
 assert.deepEqual(diff.removed, ['Smoke']);
 assert.deepEqual(diff.changed, [{name:'Wing', fields:['color']}]);
 assert.deepEqual(diff.settings, ['code','sky']);
 assert.deepEqual(compareRevisions({},{}), {added:[],removed:[],changed:[],settings:[]});
});
