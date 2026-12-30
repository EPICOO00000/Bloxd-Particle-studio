import test from 'node:test';
import assert from 'node:assert/strict';
import { createObject, createGroup, sanitizeScene, computeParticles } from '../js/scene.js';
import { generateCode } from '../js/codegen.js';
import { makeTrail, syncTrails, trailSignature } from '../js/trails.js';
import { shareData, packScene, unpackScene, sceneText } from '../js/share.js';
import { captureObjects, insertObjects } from '../js/object-library.js';
import { duplicateNodes } from '../js/edits.js';

const scene = (objects) => sanitizeScene({ objects }).objects;
const key = (t, x) => ({ t, pos: [x,0,0], rot: [0,0,0], scale: [1,1,1], ease: 'linear' });
const base = () => scene([createObject('point', { id:'source', pos:[0,0,0], life:1.2, keys:[key(2,4)] })]);
const group = (objects, id) => objects.find((o) => o.id === id);
const dots = (objects, id) => objects.filter((o) => o.parent === id);

test('linked trails update with source motion and preserve IDs, appearance and export', () => {
 let objects = base(); const made = makeTrail(objects, 'source', { spacing:0.5, length:1, linked:true });
 objects = syncTrails(made.objects).objects;
 assert.ok(group(objects,made.id).liveTrail);
 const oldIds = dots(objects,made.id).map((o) => o.id);
 objects.find((o) => o.id === 'source').keys[0].pos[0] = 8;
 objects.find((o) => o.id === 'source').color = '#ff0000';
 let synced = syncTrails(objects); objects = synced.objects;
 assert.deepEqual(synced.notices, []);
 assert.deepEqual(dots(objects,made.id).map((o) => o.id), oldIds);
 assert.deepEqual(dots(objects,made.id).map((o) => o.pos[0]), [0,2,4,6]);
 assert.ok(dots(objects,made.id).every((o) => o.color === '#ff0000'));
 const snap = JSON.stringify(objects); objects = syncTrails(objects).objects; assert.equal(JSON.stringify(objects), snap, 'idempotent');
 assert.ok(generateCode(objects).particles >= 5);
 for (const d of dots(objects,made.id)) {
   const source = computeParticles(objects,d.start).find((p)=>p.id==='source');
   assert.ok(source && Math.abs(source.pos[0]-d.pos[0]) < 0.005);
 }
});

test('linked trails update for changed parent, repeats, duration and hidden source', () => {
 let objects = scene([createGroup({id:'parent',pos:[1,0,0]}), createObject('point',{id:'source',parent:'parent',pos:[0,0,0],life:1.2})]);
 const made = makeTrail(objects,'source',{spacing:0.5,linked:true}); objects = syncTrails(made.objects).objects;
 objects.find(o=>o.id==='parent').pos[0] = 3;
 objects.find(o=>o.id==='parent').repeat = 2;
 objects.find(o=>o.id==='parent').every = 3;
 objects.find(o=>o.id==='source').hidden = true;
 objects = syncTrails(objects).objects;
 assert.equal(dots(objects,made.id).length,8);
 assert.equal(dots(objects,made.id)[0].pos[0],3);
 assert.ok(group(objects,made.id).liveTrail);
});

test('editing linked particles, deleting the source, or exceeding limits safely detaches', () => {
 const made = makeTrail(base(),'source',{spacing:0.5,linked:true});
 let objects = syncTrails(made.objects).objects;
 dots(objects,made.id)[0].pos[0] = 99;
 let res = syncTrails(objects);
 assert.equal(group(res.objects,made.id).liveTrail,undefined);
 assert.equal(dots(res.objects,made.id)[0].pos[0],99);
 assert.match(res.notices[0],/detached/);
 const other = makeTrail(base(),'source',{spacing:0.5,linked:true});
 objects = syncTrails(other.objects).objects.filter((o)=>o.id!=='source');
 res=syncTrails(objects);
 assert.equal(group(res.objects,other.id).liveTrail,undefined);
 assert.equal(dots(res.objects,other.id).length,4);
 assert.match(res.notices[0],/source/);
 const third = makeTrail(base(),'source',{spacing:0.5,linked:true});
 objects=syncTrails(third.objects).objects;
 objects.find(o=>o.id==='source').life=1000;
 res=syncTrails(objects);
 assert.equal(group(res.objects,third.id).liveTrail,undefined);
 assert.equal(dots(res.objects,third.id).length,4);
 assert.match(res.notices[0],/120 particles/);
});

test('linked trails survive scene and share round trips with remapped source IDs', () => {
 const made=makeTrail(base(),'source',{spacing:0.5,linked:true});
 let objects=scene(JSON.parse(JSON.stringify(made.objects)));
 let g=group(objects,made.id);
 assert.equal(g.liveTrail.signature,trailSignature(g,objects));
 const data=shareData({objects});
 const unpacked=unpackScene(packScene(data));
 assert.equal(sceneText(unpacked),sceneText(data));
 objects=unpacked.objects; g=objects.find((o)=>o.liveTrail);
 const oldSource=g.liveTrail.source;
 assert.notEqual(oldSource,'source');
 objects.find(o=>o.id===oldSource).keys[0].pos[0]=8;
 const updated=syncTrails(objects);
 assert.deepEqual(updated.notices,[]);
 assert.deepEqual(dots(updated.objects,g.id).map(o=>o.pos[0]),[0,2,4,6]);
});

test('copying and library insertion never link to an unrelated original source', () => {
 const made=makeTrail(base(),'source',{spacing:0.5,linked:true});
 const captured=captureObjects(made.objects,[made.id]);
 assert.equal(captured.objects.find(o=>o.id===made.id).liveTrail,undefined);
 const copy=duplicateNodes(made.objects,[made.id]);
 assert.equal(copy.objects.find(o=>o.id===copy.ids[0]).liveTrail,undefined);
 const both=captureObjects(made.objects,['source',made.id]);
 const inserted=insertObjects(made.objects,both);
 const linked=inserted.objects.slice(made.objects.length).find(o=>o.liveTrail);
 assert.ok(linked);
 assert.notEqual(linked.liveTrail.source,'source');
 assert.ok(inserted.ids.includes(linked.liveTrail.source));
 const res=syncTrails(inserted.objects);
 assert.deepEqual(res.notices,[]);
 assert.ok(group(res.objects,linked.id).liveTrail);
});

test('custom trail colour and size persist and survive regeneration independently', () => {
  const source = createObject('point', { id: 'designed-source', color: '#ff0000', size: 1 });
  const made = makeTrail([source], source.id, { linked: true, color: '#22AAbb', size: 2, fade: false });
  assert.equal(made.error, undefined);
  const saved = sanitizeScene({ objects: made.objects }).objects;
  const group = saved.find((o) => o.liveTrail);
  assert.equal(group.liveTrail.color, '#22aabb'); assert.equal(group.liveTrail.size, 2);
  const changed = saved.map((o) => o.id === source.id ? { ...o, color: '#ffffff', size: 3 } : o);
  const updated = syncTrails(changed).objects;
  for (const dot of updated.filter((o) => o.parent === group.id)) {
    assert.equal(dot.color, '#22aabb'); assert.equal(dot.size, 2); assert.equal(dot.fade, false);
  }
  assert.ok(makeTrail([source], source.id, { color:'red' }).error);
  assert.ok(makeTrail([source], source.id, { size:0 }).error);
});
