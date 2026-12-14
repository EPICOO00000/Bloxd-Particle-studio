import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { TEXTURES, PLACEHOLDER_TEXTURES, createObject, sanitizeScene, computeParticles } from '../js/scene.js';
import { makeLink, readLink, payloadOf } from '../js/share.js';
import { generateCode } from '../js/codegen.js';

const added = ['snowflake', 'pixel_puff_6'];
test('new Bloxd textures: preview, saved scenes, share links, and export', async () => {
  for (const texture of added) {
    assert.ok(TEXTURES.includes(texture));
    assert.ok(PLACEHOLDER_TEXTURES.includes(texture), 'the preview must be marked as approximate');
    const png = fs.readFileSync(new URL(`../textures/${texture}.png`, import.meta.url));
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    const obj = createObject('point', { texture });
    const objects = sanitizeScene({ objects: [obj] }).objects;
    assert.equal(objects[0].texture, texture);
    assert.equal(computeParticles(objects, null)[0].texture, texture);
    const { url } = await makeLink({ objects, export: {}, code: null });
    assert.equal((await readLink(payloadOf(url))).objects[0].texture, texture);
    for (const target of ['block', 'world', 'function']) {
      const result = generateCode(objects, { target });
      const calls = [];
      const run = target === 'world' ? '\ntick(1e9)' : target === 'function' ? '\npsPlay([0, 0, 0])' : '';
      for (const part of result.parts) vm.runInNewContext(`var tick\n${part.code}${run}`, { thisPos: [0, 0, 0], api: { playParticleEffect: (p) => calls.push(p) } });
      assert.ok(calls.length > 0, target);
      assert.ok(calls.every((p) => p.texture === texture), `${target}: ${texture}`);
    }
  }
  const standalone = fs.readFileSync(new URL('../START-HERE.html', import.meta.url), 'utf8');
  for (const texture of added) assert.ok(standalone.includes(`textures/${texture}.png`), `${texture} in offline build`);
});
