import test from 'node:test';
import assert from 'node:assert/strict';
import { createTrailPresets, validateTrailPreset, TRAIL_PRESETS_KEY, MAX_TRAIL_PRESETS } from '../js/trail-presets.js';
import { createObject, sanitizeScene } from '../js/scene.js';
import { makeTrail, syncTrails } from '../js/trails.js';

class Store {
  constructor() { this.map = new Map(); this.fail = false; }
  getItem(key) { return this.map.get(key) ?? null; }
  setItem(key, value) { if (this.fail) throw Error('full'); this.map.set(key, value); }
}
const design = { spacing:'0.25', length:'1.5', fade:false, color:'#12ABCD', size:'0.8' };

test('trail presets save, reload, reject duplicate names and delete without changing designs', () => {
  const storage = new Store(), presets = createTrailPresets(storage);
  const saved = presets.add('  Blue   trail  ', design);
  assert.equal(saved.entry.name,'Blue trail');
  assert.deepEqual(saved.entry.design,{spacing:0.25,length:1.5,fade:false,color:'#12abcd',size:0.8});
  assert.ok(presets.add('blue TRAIL',design).error);
  assert.ok(presets.add(' ',design).error);
  assert.deepEqual(createTrailPresets(storage).list(),[saved.entry]);
  assert.deepEqual(presets.remove(saved.entry.id),{});
  assert.deepEqual(presets.list(),[]);
  assert.ok(presets.remove(saved.entry.id).error);
});

test('trail preset validation preserves inherit choices and rejects bad values', () => {
  const inherited = {...design, color:null, size:null};
  assert.deepEqual(validateTrailPreset(inherited).design,{spacing:0.25,length:1.5,fade:false,color:null,size:null});
  for (const patch of [{spacing:''},{spacing:0},{length:31},{fade:'false'},{color:'red'},{size:0},{size:Infinity}]) assert.ok(validateTrailPreset({...design,...patch}).error);
});

test('trail preset storage failures, limits and malformed content are safe', () => {
  const storage = new Store(), presets = createTrailPresets(storage);
  storage.setItem(TRAIL_PRESETS_KEY,'not json'); assert.deepEqual(presets.list(),[]);
  storage.setItem(TRAIL_PRESETS_KEY,JSON.stringify([{id:'bad',name:'broken',design:{}}])); assert.deepEqual(presets.list(),[]);
  storage.fail=true; assert.ok(presets.add('Fail',design).error);
  assert.ok(createTrailPresets(null).add('Fail',design).error);
  storage.fail=false;
  for(let i=0;i<MAX_TRAIL_PRESETS;i++) assert.ok(presets.add(`Preset ${i}`,design).entry);
  assert.ok(presets.add('Too many',design).error);
  const id=presets.list()[0].id; storage.fail=true; assert.ok(presets.remove(id).error); assert.equal(presets.list().length,MAX_TRAIL_PRESETS);
});

test('loaded presets make static and linked trails and preserve inheritance', () => {
  const storage=new Store(), presets=createTrailPresets(storage);
  const entry=presets.add('Inherit', {...design,color:null,size:null}).entry;
  const source=createObject('point',{id:'source',color:'#ff0000',size:1});
  const linked=makeTrail([source],source.id,{...entry.design,linked:true});
  assert.equal(linked.error,undefined);
  const group=linked.objects.find(o=>o.id===linked.id);
  assert.equal(group.liveTrail.color,undefined); assert.equal(group.liveTrail.size,undefined);
  const changed=sanitizeScene({objects:linked.objects}).objects.map(o=>o.id===source.id?{...o,color:'#00ff00',size:2}:o);
  const next=syncTrails(changed).objects.filter(o=>o.parent===group.id);
  assert.ok(next.length); assert.ok(next.every(o=>o.color==='#00ff00' && o.size===2 && !o.fade));
  const custom=presets.add('Custom',design).entry;
  const baked=makeTrail([source],source.id,{...custom.design,linked:false});
  assert.equal(baked.error,undefined); assert.ok(baked.objects.filter(o=>o.parent===baked.id).every(o=>o.color==='#12abcd' && o.size===0.8));
});
