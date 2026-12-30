import test from 'node:test';
import assert from 'node:assert/strict';
import { sketchPoint, sketchNodes } from '../js/sketch.js';
import { MAX_NODES } from '../js/forms.js';
test('sketch: bounded points, snapping, symmetry, and preserving the endpoints', () => {
 assert.deepEqual(sketchPoint(320,200),[0,0,0]);
 assert.deepEqual(sketchPoint(333,188,true),[0.5,0,0]);
 assert.deepEqual(sketchPoint(-100,999),[-6.4,-4,0]);
 const points=Array.from({length:500},(_,i)=>[i/100,Math.sin(i),0]);
 const plain=sketchNodes(points); assert.equal(plain.length,MAX_NODES);assert.deepEqual(plain[0],points[0]);assert.deepEqual(plain.at(-1),points.at(-1));
 const mirror=sketchNodes(points,true);assert.equal(mirror.length,MAX_NODES);assert.equal(mirror[0][0] + mirror.at(-1)[0],0);
 assert.equal(sketchNodes([[0,0,0],[0,0,0],[1,1,0]]).length,2);
 assert.deepEqual(sketchNodes([[NaN,0,0]]),[]);
});
