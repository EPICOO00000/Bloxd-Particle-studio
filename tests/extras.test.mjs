// Tests for what came with "do every one": a text of one's own (js/writing.js),
// colours across a shape, a picture as particles, the game's own effects,
// ready-made effects, the page on a phone, and the card of a link.
// Run with: npm test

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { createObject, sanitizeScene, sanitizeObject, computeParticles, localPoints } from '../js/scene.js';
import { generateCode, LIMITS } from '../js/codegen.js';
import { formPoints, formName, sanitizeForm, isCustom, TEXT, CLOUD } from '../js/forms.js';
import { makeLink, readLink, payloadOf, sceneText, shareData } from '../js/share.js';
import { bakeForm, morphNodes } from '../js/edits.js';
import { MAX_COUNT } from '../js/shapes.js';
import {
  TEXT_STYLES, MAX_TEXT, MAX_OUTLINED, cleanText, unwritable, canWrite, styleFor, textCount, textMin, textPoints, isTextStyle,
} from '../js/writing.js';

const root = new URL('..', import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, root), 'utf8');
const scene = (...objects) => sanitizeScene({ objects }).objects;
const span = (points, k) => Math.max(...points.map((p) => p[k])) - Math.min(...points.map((p) => p[k]));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const ORIGIN = [10, 20, -30];

/** Run every part of an export the way stacked code blocks run, and collect what the game is asked to play. */
function runExport(objects, options = {}) {
  const result = generateCode(objects, options);
  const calls = [];
  result.parts.forEach((part, i) => {
    assert.ok(part.chars <= LIMITS.chars && part.lines <= LIMITS.lines, `part ${i + 1} fits a code block`);
    assert.ok(/^[\x20-\x7e\n]*$/.test(part.code), `part ${i + 1}: only plain ASCII`);
    const got = [];
    vm.runInNewContext(part.code, { thisPos: [ORIGIN[0], ORIGIN[1] + i, ORIGIN[2]], api: { playParticleEffect: (o) => got.push(JSON.parse(JSON.stringify(o))) } }, { timeout: 5000 });
    assert.equal(got.length, part.particles, `part ${i + 1}: the number of particles it says`);
    calls.push(...got);
  });
  assert.equal(calls.length, result.particles);
  return { result, calls };
}

/** The least room between two points of a shape, measured against the usual room between neighbours. */
function tightest(points) {
  const near = points.map((p, i) => {
    let least = Infinity;
    for (let j = 0; j < points.length; j++) if (j !== i) least = Math.min(least, dist(p, points[j]));
    return least;
  });
  const usual = near.slice().sort((a, b) => a - b)[near.length >> 1];
  return Math.min(...near) / usual;
}

// ---------------------------------------------------------------- a text of one's own

test('own text: what is typed becomes capitals that can be written, and nothing else', () => {
  assert.equal(cleanText('  Hello,   wörld \u2665 ça va? \u2603 '), 'HELLO, WÖRLD \u2665 ÇA VA?');
  assert.equal(cleanText('gg wp'), 'GG WP');
  assert.equal(cleanText('e\u0301te\u0301'), 'ÉTÉ', 'an accent typed after its letter is the letter with the accent');
  assert.equal(cleanText('a\tb\nc'), 'A B C');
  assert.equal(cleanText('\u2603\u2603 ~ ^'), '', 'nothing of it can be written');
  for (const junk of [null, undefined, 5, {}, ['a']]) assert.equal(cleanText(junk), '');
  assert.equal(cleanText('x'.repeat(100)).length, MAX_TEXT);
  assert.equal(cleanText(`${'ab '.repeat(30)}`).length <= MAX_TEXT, true);
  assert.ok(!/^ | $/.test(cleanText(`${'x'.repeat(MAX_TEXT - 1)} y`)), 'cut at the longest, a text does not end with a space');
  assert.deepEqual(unwritable('snow \u2603 ok ~ \u2603'), ['\u2603', '~']);
  assert.deepEqual(unwritable('All of this can be written: 100% (yes)!'), []);
  // the letters of the Words tab, the digits, and the signs a sentence needs
  for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ÀÂÄÇÉÈÊËÎÏÑÔÖÙÛÜ!?¡¿.,:;\'"-+&/=#*()<>%_\u2665\u2605 ') assert.ok(canWrite(ch), `"${ch}" can be written`);
  for (const ch of '~^`{}[]|\\@$\u2603') assert.ok(!canWrite(ch), `"${ch}" cannot`);
  assert.deepEqual(TEXT_STYLES.map((s) => s.id), ['line', 'outline', 'arch', 'valley', 'wave', 'circle', 'down', 'ring']);
  assert.ok(isTextStyle('arch') && !isTextStyle('zzz') && !isTextStyle(undefined));
  // outline letters take many particles: a long text is written in a line instead
  assert.equal(styleFor('A'.repeat(MAX_OUTLINED), 'outline'), 'outline');
  assert.equal(styleFor('A'.repeat(MAX_OUTLINED + 1), 'outline'), 'line');
  assert.equal(styleFor(`${'A '.repeat(MAX_OUTLINED)}`.trim(), 'outline'), 'outline', 'the spaces between words are not letters');
  assert.equal(styleFor('ABC', 'zzz'), 'line');
});

test('own text: every way of writing gives the particles asked for, a letter one block high, and no two on one spot', () => {
  for (const text of ['HI', 'WELCOME TO MY WORLD', 'GG. WP: #1?', 'ÉTÉ À NOËL', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789']) {
    for (const { id: style } of TEXT_STYLES) {
      const words = { text, style: styleFor(text, style) };
      const label = `"${text}" ${style}`;
      const least = textMin(words);
      const usual = textCount(text, words.style);
      assert.ok(least >= 1 && least <= usual && usual <= MAX_COUNT, `${label}: ${least} at least, ${usual} as a rule`);
      for (const count of [1, least, usual, MAX_COUNT]) {
        const points = textPoints(words, count);
        assert.equal(points.length, Math.max(count, least), `${label}: ${count} asked for`);
        assert.ok(points.every((p) => p.length === 3 && p.every(Number.isFinite)), `${label}: every point is a point`);
        assert.equal(new Set(points.map((p) => p.map((v) => v.toFixed(5)).join())).size, points.length, `${label} with ${count}: no two on one spot`);
      }
      const points = textPoints(words, usual);
      assert.ok(tightest(points) > 0.04, `${label}: no clump of particles (${tightest(points).toFixed(3)})`);
      // its middle is in the middle
      for (const k of [0, 1]) {
        const mid = (Math.max(...points.map((p) => p[k])) + Math.min(...points.map((p) => p[k]))) / 2;
        assert.ok(Math.abs(mid) < 0.05 || style === 'ring', `${label}: centred on axis ${k} (${mid})`);
      }
      assert.deepEqual(textPoints(words, usual), points, `${label}: the same points every time`);
    }
  }
  // a capital letter is one block high, however long the text is
  for (const text of ['I', 'HELLO', 'THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG']) {
    const points = textPoints({ text: cleanText(text), style: 'line' }, 600);
    assert.ok(Math.abs(span(points, 1) - 1) < 0.02, `"${text}": ${span(points, 1)} blocks high`);
    assert.equal(span(points, 2), 0, 'flat');
  }
  const wide = (text, style = 'line') => span(textPoints({ text, style }, 300), 0);
  assert.ok(wide('HELLO HELLO') > 2 * wide('HELLO') && wide('HELLO HELLO') < 2.5 * wide('HELLO'), 'twice the text is twice as wide');
  assert.ok(wide('HELLO') > 3 && wide('HELLO') < 4.5, `five letters are about four blocks wide (${wide('HELLO')})`);
  // an accent stands above the letter, and a comma hangs below the line
  assert.ok(span(textPoints({ text: 'ÉTÉ', style: 'line' }, 100), 1) > 1.15);
  assert.ok(span(textPoints({ text: 'A,B', style: 'line' }, 100), 1) > 1.05);
});

test('own text: the ways of writing are what their names say', () => {
  const text = 'WELCOME HOME';
  const of = (style, count = 400) => textPoints({ text, style }, count);
  const line = of('line');
  // outline letters: thicker by their line, and many more corners
  const outline = of('outline');
  assert.ok(span(outline, 1) > 1.1 && span(outline, 1) < 1.3, `outline letters are a line thicker (${span(outline, 1)})`);
  assert.ok(span(outline, 0) > span(line, 0), 'and stand further apart');
  assert.ok(textMin({ text, style: 'outline' }) > 1.5 * textMin({ text, style: 'line' }), 'and have more corners');
  // on an arch: the middle of the text is higher than its ends; in a valley: lower
  const middleAndEnds = (points) => {
    const w = span(points, 0) / 2;
    const mean = (list) => list.reduce((s, p) => s + p[1], 0) / list.length;
    return [mean(points.filter((p) => Math.abs(p[0]) < w * 0.2)), mean(points.filter((p) => Math.abs(p[0]) > w * 0.8))];
  };
  const [archMid, archEnds] = middleAndEnds(of('arch'));
  assert.ok(archMid > archEnds + 0.8, `an arch: the middle is ${archMid - archEnds} above the ends`);
  const [valleyMid, valleyEnds] = middleAndEnds(of('valley'));
  assert.ok(valleyMid < valleyEnds - 0.5, `a valley: the middle is ${valleyEnds - valleyMid} below the ends`);
  // on a wave: taller than the line, as wide
  const wave = of('wave');
  assert.ok(span(wave, 1) > 1.3 && Math.abs(span(wave, 0) - span(line, 0)) < 0.5);
  // round a circle: as tall as it is wide, and empty in the middle
  const circle = of('circle');
  assert.ok(Math.abs(span(circle, 0) - span(circle, 1)) < 0.25 * span(circle, 0), 'round');
  assert.ok(Math.min(...circle.map((p) => Math.hypot(p[0], p[1]))) > 0.25 * span(circle, 0), 'nothing in its middle');
  // downwards: one letter under the other
  const down = of('down');
  assert.ok(span(down, 0) < 1.2 && span(down, 1) > 11 && span(down, 1) < 16, `downwards: ${span(down, 0)} wide and ${span(down, 1)} tall`);
  // around a ring: in 3D, the letters upright and one block high, at the same distance from the middle; a longer text is a bigger ring
  const ring = of('ring');
  const radii = ring.map((p) => Math.hypot(p[0], p[2]));
  assert.ok(Math.max(...radii) - Math.min(...radii) < 0.005 * radii[0], 'every particle is on the ring');
  assert.ok(Math.abs(span(ring, 1) - 1) < 0.02 && span(ring, 2) > 1.5 * radii[0], 'upright, and all the way around');
  const ringOf = (words) => Math.max(...textPoints({ text: words, style: 'ring' }, 300).map((p) => Math.hypot(p[0], p[2])));
  assert.ok(ringOf('WELCOME HOME WELCOME HOME') > 1.9 * ringOf('WELCOME HOME'));
  assert.ok(Math.abs(2 * Math.PI * radii[0] * 0.94 - span(line, 0)) < 0.2, 'the text is as long on the ring as it is in a line');
  assert.ok(ringOf('HI') > 0.499, 'a short text keeps a ring it can stand on');
  // nothing to write is one particle
  assert.deepEqual(textPoints({ text: '', style: 'line' }, 50), [[0, 0, 0]]);
  assert.deepEqual(textPoints(null, 50), [[0, 0, 0]]);
  // the longest text of the signs with the most corners still fits a shape
  for (const { id: style } of TEXT_STYLES) {
    const worst = '#'.repeat(style === 'outline' ? MAX_OUTLINED : MAX_TEXT);
    assert.ok(textMin({ text: worst, style }) <= MAX_COUNT, `${style}: ${textMin({ text: worst, style })} corners at most`);
  }
});

test('own text: it is an object like any other: saved, shared, exported, shaped and morphed', async () => {
  const words = { text: 'GG WP!', style: 'arch' };
  const made = createObject(TEXT, { id: 't', words, count: textCount(words.text, words.style), pos: [0.5, 2.5, 0.5] });
  assert.equal(made.name, 'GG WP!', 'it is called what it says');
  assert.ok(isCustom(TEXT) && formName(made) === 'GG WP!');
  const [text] = scene(made);
  assert.deepEqual(text.words, words);
  assert.equal(text.count, textCount('GG WP!', 'arch'));
  assert.deepEqual(text.params, {});
  assert.deepEqual(scene(...JSON.parse(JSON.stringify([text]))), [text], 'loading it again changes nothing');
  assert.deepEqual(localPoints(text).map((p) => p.slice()), textPoints(words, text.count));
  // what a file may hold
  assert.equal(sanitizeForm({ shape: TEXT }), null);
  assert.equal(sanitizeForm({ shape: TEXT, words: { text: '  \u2603 ' } }), null);
  assert.equal(sanitizeObject({ shape: TEXT, words: 5 }).shape, 'point', 'a text without a text is a single particle');
  assert.deepEqual(sanitizeForm({ shape: TEXT, words: { text: 'ok', style: 'nope', more: 1 }, count: 1, params: { a: 1 } }),
    { shape: TEXT, count: textMin({ text: 'OK', style: 'line' }), params: {}, words: { text: 'OK', style: 'line' } });
  assert.equal(sanitizeForm({ shape: TEXT, words: { text: 'x'.repeat(99), style: 'outline' }, count: 1e9 }).count, MAX_COUNT);
  assert.equal(sanitizeForm({ shape: TEXT, words: { text: 'x'.repeat(99), style: 'outline' } }).words.style, 'line');
  assert.equal(sanitizeForm({ shape: TEXT, words: { text: 'abc' } }).count, textCount('ABC', 'line'), 'no number: the usual one');
  assert.equal(sanitizeObject({ shape: TEXT, words: { text: 'abc' } }).name, 'ABC');
  assert.equal(sanitizeObject({ shape: TEXT, words: { text: 'abc' }, name: 'My sign' }).name, 'My sign');
  // an object that is no text has no such field: old files and old code stay as they were
  for (const shape of ['heart', 'point', 'word-welcome']) assert.ok(!('words' in scene({ shape })[0]), `${shape}: no words`);
  // a link carries it
  const data = { objects: [text], export: {}, code: null };
  const link = await makeLink(data);
  const back = await readLink(payloadOf(link.url));
  assert.equal(sceneText(back), sceneText(shareData(data)));
  assert.deepEqual(back.objects[0].words, words);
  assert.ok(link.chars < 260, `a text is a short link (${link.chars})`);
  // the exported code puts every particle where the preview shows it
  const placed = scene({ ...text, rot: [0, 30, 0], scale: [2, 2, 2] });
  const shown = computeParticles(placed, null);
  const { calls } = runExport(placed);
  assert.equal(calls.length, text.count);
  const want = shown.map((p) => p.pos.map((v, k) => Math.round((v + ORIGIN[k]) * 100) / 100).join());
  assert.deepEqual(calls.map((c) => c.pos1.map((v) => Math.round(v * 100) / 100).join()).sort(), want.slice().sort());
  // the Shape Studio bends it, and "Turn into loose points" keeps every particle where it is
  const bent = scene({ ...text, deform: [{ kind: 'twist' }] })[0];
  assert.equal(bent.deform.length, 1);
  assert.notDeepEqual(formPoints(bent), formPoints(text));
  const loose = bakeForm(JSON.parse(JSON.stringify(text)));
  assert.equal(loose.shape, CLOUD);
  assert.ok(!('words' in loose), 'loose points are no text any more');
  assert.deepEqual(loose.points, formPoints(text).map((p) => p.map((v) => Number(v.toFixed(4)) + 0)));
  // a shape can turn into a text
  const morph = morphNodes(scene(createObject('heart', { id: 'h', pos: [0.5, 2, 0.5] }), { ...text, id: 't' }), ['h', 't']);
  assert.ok(!morph.error, morph.error);
  const heart = scene(...morph.objects)[0];
  assert.deepEqual(heart.keys[heart.keys.length - 1].form.words, words, 'the key has the text');
  runExport(scene(...morph.objects));
});

test('own text: the page has the button, the box and the ways of writing', () => {
  const html = read('index.html');
  const app = read('js/app.js');
  assert.ok(/<button id="add-text"[^>]*>\+ Write your own text<\/button>/.test(html), 'the button is in Add');
  assert.ok(html.indexOf('id="add-draw"') < html.indexOf('id="add-text"') && html.indexOf('id="add-text"') < html.indexOf('id="shape-search"'), 'under "Draw your own shape", above the shapes');
  assert.ok(app.includes("$('#add-text').onclick = writeText;"));
  assert.ok(/function writeText\(\) \{[\s\S]*?createObject\(TEXT, /.test(app));
  assert.ok(app.includes("node.shape === TEXT ? textSection(node)"), 'a text has its settings where a shape has its sliders');
  assert.ok(/TEXT_STYLES\.map\(\(style\) => h\('option', \{ value: style\.id \}, style\.name\)\)/.test(app), 'every way of writing can be chosen');
  assert.ok(app.includes('maxLength: MAX_TEXT'));
  // what the window "What's new" says about it is true
  assert.ok(/Write your own text/.test(html.slice(html.indexOf('id="about-news"'))));
});
