import test from 'node:test'; import assert from 'node:assert/strict';
import {createTrash, TRASH_LIMIT} from '../js/trash.js';
test('deleted scenes: bounded, persistent, and failure is reported',()=>{
 const m=new Map();const store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};const trash=createTrash(store);
 for(let i=0;i<TRASH_LIMIT+1;i++)assert.equal(trash.save(String(i),{name:String(i),objects:[]}),true);
 assert.equal(createTrash(store).list().length,TRASH_LIMIT);assert.equal(trash.list()[0].id,String(TRASH_LIMIT));
 assert.equal(trash.remove(String(TRASH_LIMIT)),true);assert.equal(trash.list().length,TRASH_LIMIT-1);
 const denied=createTrash({getItem(){throw Error()},setItem(){throw Error()}});assert.equal(denied.save('x',{objects:[]}),false);assert.deepEqual(denied.list(),[]);
});
