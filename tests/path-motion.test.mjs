import test from 'node:test';
import assert from 'node:assert/strict';
import { createObject, createGroup, sanitizeScene } from '../js/scene.js';
import { animateAlongPath } from '../js/path-motion.js';

const path = (extra={}) => createObject('own:path', { id:'guide', path:{nodes:[[0,0,0],[4,0,0]],closed:false,smooth:false,mode:'line'}, ...extra });
const point = (extra={}) => createObject('point', {id:'source', pos:[2,1,0], ...extra});

test('drawn path becomes ordinary relative, evenly timed keys and survives a scene round trip', () => {
 const objects=[point(), path()]; const r=animateAlongPath(objects,'source','guide',{seconds:2,steps:4});
 assert.equal(r.error,undefined); assert.deepEqual(r.objects[0].keys.map(k=>k.pos),[[3,1,0],[4,1,0],[5,1,0],[6,1,0]]);
 assert.deepEqual(r.objects[0].keys.map(k=>k.t),[0.5,1,1.5,2]); assert.equal(objects[0].keys.length,0);
 assert.deepEqual(sanitizeScene({objects:r.objects}).objects[0].keys,r.objects[0].keys);
});
test('closed paths return to start; transformations and parent scale are accounted for', () => {
 const group=createGroup({id:'parent',scale:[2,2,2]});
 const guide=path({path:{nodes:[[0,0,0],[4,0,0],[4,4,0]],closed:true,smooth:false,mode:'line'},scale:[2,2,2]});
 const r=animateAlongPath([group,point({parent:'parent'}),guide],'source','guide',{seconds:4,steps:4});
 assert.equal(r.error,undefined); assert.deepEqual(r.objects[1].keys.at(-1).pos,[2,1,0]);
 assert.ok(r.objects[1].keys.some(k=>k.pos[0]>2));
});
test('invalid inputs do not change a scene', () => {
 const objects=[point(),path()]; const original=JSON.stringify(objects);
 for (const [id,opts] of [['missing',{}],['guide',{seconds:0}],['guide',{steps:13}],['guide',{seconds:.2,steps:8}]]) assert.ok(animateAlongPath(objects,'source',id,opts).error);
 assert.equal(JSON.stringify(objects),original);
 assert.ok(animateAlongPath([createGroup({id:'g',scale:[0,1,1]}),point({parent:'g'}),path()],'source','guide',{}).error);
});

test('editing a guide and reapplying regenerates movement without mutating earlier keys', () => {
 const original=[point(),path()];
 const first=animateAlongPath(original,'source','guide',{seconds:2,steps:4});
 const prior=JSON.stringify(first.objects[0].keys);
 const edited=first.objects.map(o=>o.id==='guide' ? {...o,path:{...o.path,nodes:[[0,0,0],[0,4,0]]}} : o);
 const updated=animateAlongPath(edited,'source','guide',{seconds:2,steps:4});
 assert.equal(updated.error,undefined);
 assert.deepEqual(updated.objects[0].keys.at(-1).pos,[2,5,0]);
 assert.deepEqual(first.objects[0].keys.at(-1).pos,[6,1,0]);
 assert.equal(JSON.stringify(first.objects[0].keys),prior);
});
