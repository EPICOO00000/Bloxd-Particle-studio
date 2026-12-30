import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeMarkers, MAX_MARKERS } from '../js/markers.js';
import { createObject } from '../js/scene.js';
import { packScene, unpackScene, sceneText, shareData } from '../js/share.js';

test('timeline markers sanitize untrusted labels and times, sort and cap', () => {
 assert.deepEqual(sanitizeMarkers([{time:2,label:'  Big\n flash  '},{time:'1.2349',label:''},{time:null},{time:Infinity}]), [{time:1.235,label:'Marker'},{time:2,label:'Big flash'}]);
 assert.equal(sanitizeMarkers(Array.from({length:120},()=>({time:99999,label:'x'.repeat(100)}))).length,MAX_MARKERS);
 const m=sanitizeMarkers([{time:-3,label:'x'.repeat(100)},{time:99999,label:'a'}]); assert.equal(m[0].time,0); assert.equal(m[0].label.length,60); assert.equal(m[1].time,6300);
 assert.deepEqual(sanitizeMarkers(null),[]);
});
test('markers survive compact and full share scene formats; old links remain unchanged', () => {
 const data={objects:[createObject('point')], export:null,code:null,markers:[{time:2.5,label:'Burst'}]};
 assert.deepEqual(shareData(data).markers, data.markers);
 for(const full of [false,true]) { const unpacked=unpackScene(packScene(data,{full})); assert.deepEqual(unpacked.markers,data.markers); assert.equal(sceneText(unpacked),sceneText({...data, export:unpacked.export})); }
 assert.equal(unpackScene(packScene({...data,markers:[]})).markers,undefined);
});
