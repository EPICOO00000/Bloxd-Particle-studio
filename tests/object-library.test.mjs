import test from 'node:test';
import assert from 'node:assert/strict';
import { captureObjects, insertObjects, createObjectLibrary, OBJECT_LIBRARY_LIMIT } from '../js/object-library.js';
import { createGroup, createObject, sanitizeScene } from '../js/scene.js';
const storage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k,v) => m.set(k,v) }; };
test('object library: save complete groups and insert independent copies', () => {
 const original = sanitizeScene({objects:[createGroup({id:'g'}),createObject('heart',{id:'h',parent:'g'}),createObject('point',{id:'p'})]}).objects;
 const captured = captureObjects(original,['g','h']);
 assert.equal(captured.objects.length,2);
 assert.ok(captureObjects(original,['h']).error, 'do not silently drop an animated parent');
 const store = storage(); const lib = createObjectLibrary(store);
 assert.ok(lib.add('Heart','Effects',captured.objects).entry);
 assert.equal(createObjectLibrary(store).list()[0].folder,'Effects');
 const first = insertObjects(original,lib.list()[0]);
 assert.equal(first.objects.length,5);
 assert.equal(first.ids.length,1);
 const root = first.objects.find(o=>o.id===first.ids[0]);
 assert.equal(first.objects.find(o=>o.parent===root.id).shape,'heart');
 assert.notEqual(root.id,'g');
 assert.equal(original.length,3);
 const second = insertObjects(first.objects,lib.list()[0]);
 assert.notEqual(second.ids[0],first.ids[0]);
 assert.ok(insertObjects(original,{objects:[]}).error);
 assert.equal(lib.remove(lib.list()[0].id),true);
 assert.deepEqual(lib.list(),[]);
});
test('object library: quota errors never claim success', () => {
 const objects = [createObject('heart')];
 const fail = createObjectLibrary({getItem(){return null},setItem(){throw Error('quota')}});
 assert.ok(fail.add('x','',objects).error);
 const lib = createObjectLibrary(storage());
 for (let i=0;i<OBJECT_LIBRARY_LIMIT;i++) assert.ok(lib.add(String(i),'',objects).entry);
 assert.ok(lib.add('one more','',objects).error);
});

test('object library: malformed labels and external pictures are not trusted', () => {
 const store = storage();
 store.setItem('bloxd-particle-studio.object-library.v1', JSON.stringify([{id:'one', objects:[{}], name:{bad:true}, folder:[], picture:'https://example.com/tracker'}]));
 const item = createObjectLibrary(store).list()[0];
 assert.equal(item.name, 'Saved item');
 assert.equal(item.folder, 'Unfiled');
 assert.equal(item.picture, '');
});
