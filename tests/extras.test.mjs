// Tests for what came with "do every one": a text of one's own (js/writing.js),
// colours across a shape, a picture as particles, the game's own effects,
// ready-made effects, the page on a phone, and the card of a link.
// Run with: npm test

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { createObject, createGroup, sanitizeScene, sanitizeObject, computeParticles, localPoints } from '../js/scene.js';
import { generateCode, LIMITS } from '../js/codegen.js';
import { formPoints, formName, sanitizeForm, isCustom, TEXT, CLOUD } from '../js/forms.js';
import { makeLink, readLink, payloadOf, sceneText, shareData, loadOf } from '../js/share.js';
import { SHADES, BANDS, RAINBOW_BANDS, isShade, shadeOf, alongOf, bandsOf, shaded, originOf, hueColor, partnerColor } from '../js/shades.js';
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
    if (!options.target || options.target === 'block') assert.ok(part.chars <= (options.maxChars || LIMITS.chars) && part.lines <= (options.maxLines || LIMITS.lines), `part ${i + 1} fits a code block`);
    assert.ok(/^[\x20-\x7e\n]*$/.test(part.code), `part ${i + 1}: only plain ASCII`);
    const got = [];
    // (World Code draws on a timer, and a function is called: here, once)
    const more = options.target === 'world' ? '\ntick(1e9)' : options.target === 'function' ? '\npsPlay([10, 20, -30], [1, 0, 0])' : '';
    vm.runInNewContext(`var tick\n${part.code}${more}`, { thisPos: [ORIGIN[0], ORIGIN[1] + i, ORIGIN[2]], api: { playParticleEffect: (o) => got.push(JSON.parse(JSON.stringify(o))) } }, { timeout: 5000 });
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

// ---------------------------------------------------------------- colours across a shape

const key = (t, o = {}) => ({ t, pos: [0.5, 2, 0.5], rot: [0, 0, 0], scale: [1, 1, 1], ease: 'smooth', ...o });
const hexOf = (rgb) => `#${rgb.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const sorted = (list) => list.slice().sort();

test('colours across a shape: the ways, and which particle gets which colour', () => {
  assert.deepEqual(SHADES.map((s) => s.id), ['up', 'side', 'out', 'round', 'rainbow-side', 'rainbow-up', 'rainbow-out', 'rainbow-round']);
  assert.ok(SHADES.every((s) => s.name && s.about && s.rainbow === s.id.startsWith('rainbow-')));
  assert.equal(new Set(SHADES.map((s) => s.name)).size, SHADES.length, 'every way has a name of its own');
  assert.ok(isShade('up') && !isShade('zzz') && !isShade(undefined) && !isShade('toString') && !isShade(5));
  // how far along every point is
  const cross = [[-1, 0, 0], [1, 0, 0], [0, -2, 0], [0, 2, 0], [0, 0, 0]];
  assert.deepEqual(alongOf(cross, 'side'), [0, 1, 0.5, 0.5, 0.5]);
  assert.deepEqual(alongOf(cross, 'up'), [0.5, 0.5, 0, 1, 0.5]);
  assert.deepEqual(alongOf(cross, 'out'), [0.5, 0.5, 1, 1, 0]);
  // around: from the top, clockwise (a flat shape lies in X and Y)
  assert.deepEqual(alongOf([[0, 1, 0], [1, 0, 0], [0, -1, 0], [-1, 0, 0]], 'round'), [0, 0.25, 0.5, 0.75]);
  // a shape that lies flat (X and Z) is gone around about the upright, and so is one with depth
  assert.deepEqual(alongOf([[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]], 'round'), [0, 0.25, 0.5, 0.75]);
  assert.deepEqual(alongOf([[0, 0, 1], [1, 1, 0], [0, 0, -1], [-1, -1, 0]], 'round'), [0, 0.25, 0.5, 0.75]);
  // nothing to measure along: everything is at the beginning
  assert.deepEqual(alongOf([[0, 1, 0], [5, 1, 0]], 'up'), [0, 0]);
  assert.deepEqual(alongOf([[1, 0, 0], [-1, 0, 0]], 'out'), [0, 0], 'a ring has nothing nearer its middle');
  assert.deepEqual(alongOf([], 'up'), []);
  // the bands: every point is in exactly one, in the order of the shape
  for (const shape of ['heart', 'circle', 'disc', 'cube', 'sphere', 'word-welcome', 'line']) {
    for (const { id, rainbow } of SHADES) {
      const obj = scene(createObject(shape, { id: 'a', color: '#ff0000', color2: '#0000ff', shade: id }))[0];
      const bands = bandsOf(obj);
      const label = `${shape} ${id}`;
      assert.ok(bands.length >= 1 && bands.length <= (rainbow ? RAINBOW_BANDS : BANDS), `${label}: ${bands.length} bands`);
      assert.deepEqual(bands.flatMap((b) => b.indices).sort((a, b) => a - b), localPoints(obj).map((_, i) => i), `${label}: every point once`);
      assert.ok(bands.every((b) => b.indices.length && /^#[0-9a-f]{6}$/.test(b.color) && b.indices.every((v, i) => !i || v > b.indices[i - 1])), label);
      assert.equal(new Set(bands.map((b) => b.color)).size, bands.length, `${label}: every band has a colour of its own`);
      // (a line has no height and nothing to go around)
      if (!rainbow && id !== 'out' && (shape !== 'line' || id === 'side')) {
        assert.equal(bands[0].color, '#ff0000', `${label}: it begins with the first colour`);
        assert.equal(bands[bands.length - 1].color, '#0000ff', `${label}: and ends with the second`);
      }
    }
  }
  // two colours: in even steps from the first to the second
  const up = bandsOf(scene(createObject('disc', { id: 'a', count: 200, color: '#000000', color2: '#ffffff', shade: 'up' }))[0]);
  assert.deepEqual(up.map((b) => b.color), ['#000000', '#242424', '#494949', '#6d6d6d', '#929292', '#b6b6b6', '#dbdbdb', '#ffffff']);
  const disc = localPoints(scene(createObject('disc', { id: 'a', count: 200 }))[0]);
  const [low, high] = [Math.min(...disc.map((p) => p[1])), Math.max(...disc.map((p) => p[1]))];
  up.forEach((band, n) => {
    for (const i of band.indices) {
      assert.ok(disc[i][1] >= low + ((high - low) * n) / 8 - 1e-9 && disc[i][1] <= low + ((high - low) * (n + 1)) / 8 + 1e-9, `band ${n} is slice ${n + 1} from the bottom`);
    }
  });
  // around the middle, two colours go there and back: the particles at the top have the first, the ones at the bottom the second
  const round = scene(createObject('circle', { id: 'a', count: 64, color: '#ff0000', color2: '#0000ff', shade: 'round' }))[0];
  const ring = localPoints(round);
  const colourAt = new Map(bandsOf(round).flatMap((b) => b.indices.map((i) => [i, b.color])));
  const top = ring.map((p, i) => [p[1], i]).sort((a, b) => b[0] - a[0]);
  assert.equal(colourAt.get(top[0][1]), '#ff0000');
  assert.equal(colourAt.get(top[top.length - 1][1]), '#0000ff');
  for (const [i, p] of ring.entries()) {
    const mirror = ring.findIndex((q) => Math.abs(q[0] + p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6);
    if (mirror >= 0 && Math.abs(p[0]) > 0.05) assert.equal(colourAt.get(i), colourAt.get(mirror), 'left and right are alike');
  }
  // a rainbow has its own colours, red first; around the middle it closes, from side to side it ends in violet
  const rainbow = bandsOf(scene(createObject('disc', { id: 'a', count: 300, shade: 'rainbow-side' }))[0]);
  assert.equal(rainbow.length, RAINBOW_BANDS);
  assert.equal(rainbow[0].color, hueColor(0));
  assert.equal(rainbow[RAINBOW_BANDS - 1].color, hueColor(280));
  assert.deepEqual([0, 60, 120, 180, 240, 300, 360, -60].map(hueColor), ['#ff2828', '#ffff28', '#28ff28', '#28ffff', '#2828ff', '#ff28ff', '#ff2828', '#ff28ff']);
  const wheel = bandsOf(scene(createObject('circle', { id: 'a', count: 60, shade: 'rainbow-round' }))[0]);
  assert.deepEqual(wheel.map((b) => b.color), Array.from({ length: 12 }, (_, n) => hueColor(30 * n)));
  assert.ok(wheel.every((b) => b.indices.length === 5), 'twelve even slices of a circle');
  // the colour that is offered as the second one shows next to the first
  assert.deepEqual(['#ff0000', '#ffff00', '#00ff00', '#0000ff', '#ffffff', '#808080', '#000000'].map(partnerColor),
    ['#ff00ff', '#ff0000', '#ffff00', '#00ffff', '#4a9dff', '#4a9dff', '#4a9dff']);
  for (const hex of ['#ffd24a', '#ff4d7a', '#3fa9f5', '#123456']) assert.notEqual(partnerColor(hex), hex);
});

test('colours across a shape: files, links and what has none', async () => {
  const [heart] = scene(createObject('heart', { id: 'h', shade: 'rainbow-up' }));
  assert.equal(heart.shade, 'rainbow-up');
  assert.deepEqual(scene(...JSON.parse(JSON.stringify([heart]))), [heart], 'loading it again changes nothing');
  // only what is known, and only on a shape
  assert.ok(!('shade' in scene({ shape: 'heart', shade: 'zzz' })[0]));
  assert.ok(!('shade' in scene({ shape: 'heart', shade: null })[0]));
  assert.ok(!('shade' in scene({ shape: 'point', shade: 'up' })[0]), 'a single particle has nothing to go across');
  assert.ok(!('shade' in scene(createGroup({ id: 'g', shade: 'up' }))[0]));
  // an object without one has no such field: old files, old links and old code stay as they were
  for (const shape of ['heart', 'point', 'cube']) assert.ok(!('shade' in scene({ shape })[0]));
  const plain = scene(createObject('heart', { id: 'a', color2: '#00ff00' }), createObject('circle', { id: 'b', start: 1 }));
  assert.equal(shaded(plain), plain, 'a scene without shades is taken as it is');
  assert.ok(!/\bH\(|const H = /.test(generateCode(plain).parts[0].code), 'and its code has no helper for bands');
  // a link carries it
  const data = { objects: [heart], export: {}, code: null };
  const link = await makeLink(data);
  const back = await readLink(payloadOf(link.url));
  assert.equal(back.objects[0].shade, 'rainbow-up');
  assert.equal(sceneText(back), sceneText(shareData(data)));
  // a shade is at work on a shape, but not while a key changes that shape (a morph)
  assert.equal(shadeOf(heart).id, 'rainbow-up');
  const morphing = scene(createObject('heart', { id: 'm', shade: 'up', color2: '#00ff00', keys: [key(1, { form: { shape: 'star', count: 20 } })] }))[0];
  assert.equal(morphing.shade, 'up', 'it keeps the setting');
  assert.equal(shadeOf(morphing), null);
  assert.equal(bandsOf(morphing), null);
  assert.deepEqual(shaded([morphing]), [morphing]);
  assert.equal(shadeOf(null), null);
  // the bands are the same objects as long as the object is the same (their plans are worked out once), and new ones after a change
  const first = shaded([heart]);
  assert.equal(shaded([heart])[0], first[0]);
  assert.deepEqual(originOf(first[0]), { id: 'h', indices: bandsOf(heart)[0].indices });
  assert.equal(originOf(heart), undefined);
  heart.color = '#00ff00';
  heart.shade = 'up';
  heart.color2 = '#0000ff';
  const second = shaded([heart]);
  assert.notEqual(second[0], first[0]);
  assert.equal(second[0].color, '#00ff00');
  // a band is the object with some of its points and one colour
  const { id, shape, count, params, points, color, color2, ...rest } = second[0];
  const { id: _id, shape: _shape, count: _count, params: _params, color: _color, color2: _color2, shade: _shade, ...own } = heart;
  const all = localPoints(heart);
  assert.deepEqual(rest, { ...own, whole: { reach: 1, box: [[0, 1, 2].map((k) => Math.min(...all.map((p) => p[k]))), [0, 1, 2].map((k) => Math.max(...all.map((p) => p[k])))] } });
  assert.deepEqual([id, shape, color2, params, count], ['h~0', CLOUD, null, {}, points.length]);
  // how heavy a scene is for a link: every band is planned like an object
  const moving = (shade) => scene(createObject('heart', { id: 'a', shade, keys: [key(1, { pos: [3, 2, 0.5] })] }));
  assert.deepEqual(loadOf(moving(undefined)), { particles: 88, plans: 2 });
  assert.deepEqual(loadOf(moving('up')), { particles: 88, plans: 2 * BANDS });
  assert.deepEqual(loadOf(moving('rainbow-up')), { particles: 88, plans: 2 * RAINBOW_BANDS });
});

/** A scene with its shaded objects as loose points of their own: objects like any other, written the way they always were. */
const asLoosePoints = (objects) => shaded(objects).map((o, n) => (originOf(o) ? { ...JSON.parse(JSON.stringify(o)), id: `band${n}` } : o));
/** What the game is asked to play, without the order: place, colours, life, flight. */
const callsOf = (objects, options) => sorted(runExport(objects, options).calls.map((c) => JSON.stringify(c)));
/** What the 3D view shows at a time: place and colour of every particle. */
const viewOf = (objects, time) => sorted(computeParticles(objects, time).map((p) => `${p.pos.map((v) => v.toFixed(6)).join()} ${hexOf(p.rgb)} ${p.alpha.toFixed(4)} ${p.size}`));

test('colours across a shape: the 3D view and the code show every particle in its colour, standing, flying, in groups', () => {
  const scenes = {
    'standing still': [createObject('heart', { id: 'a', color: '#ff0000', color2: '#0000ff', shade: 'up', rot: [0, 40, 20], scale: [2, 1, 1] })],
    'a rainbow': [createObject('circle', { id: 'a', count: 36, shade: 'rainbow-round' }), createObject('star', { id: 'b', pos: [3, 2, 0.5] })],
    'fading, flying apart': [createObject('disc', { id: 'a', count: 60, color2: '#00ffff', shade: 'out', fade: true, expand: 1.5, life: 3 })],
    'later, fading in': [createObject('heart', { id: 'a', color2: '#0000ff', shade: 'side', start: 1, fadeIn: true })],
    'keys that move, turn and colour it': [createObject('heart', { id: 'a', color2: '#0000ff', shade: 'up',
      keys: [key(1, { pos: [3, 2, 0.5], rot: [0, 0, 90] }), key(2, { pos: [3, 4, 0.5], color: '#00ff00' }), key(3, { pos: [0.5, 4, 0.5], scale: [2, 2, 2], size: 0.6 })] })],
    'hidden by darkening, played three times': [createObject('cube', { id: 'a', count: 40, blend: 0, shade: 'rainbow-up', repeat: 3, every: 1, life: 1.2,
      keys: [key(0.8, { rot: [0, 180, 0] })] })],
    'in a group that turns, next to a plain one': [
      createGroup({ id: 'g', pos: [0.5, 3, 0.5], keys: [key(2, { pos: [0.5, 3, 0.5], rot: [0, 180, 0], ease: 'linear' })] }),
      createObject('star', { id: 'a', parent: 'g', pos: [2, 0, 0], color2: '#ffffff', shade: 'round' }),
      createObject('circle', { id: 'b', parent: 'g', pos: [-2, 0, 0], count: 12 })],
    'a text': [createObject(TEXT, { id: 'a', words: { text: 'RAINBOW', style: 'wave' }, count: 150, shade: 'rainbow-side', start: 0.5 })],
    'bent in the Shape Studio': [createObject('square', { id: 'a', count: 40, color2: '#00ff00', shade: 'up', deform: [{ kind: 'twist' }] })],
  };
  for (const [label, list] of Object.entries(scenes)) {
    const objects = scene(...list);
    const loose = asLoosePoints(objects);
    assert.ok(loose.length > objects.length, `${label}: it is several objects for the game`);
    // the code: exactly what the bands would be as objects of loose points, each written by itself
    for (const options of [{}, { target: 'world' }, { target: 'function' }, { precision: 10 }]) {
      const [got, want] = [callsOf(objects, options), callsOf(loose, options)];
      assert.equal(got.length, want.length, `${label}: as many particles`);
      assert.deepEqual(got, want, `${label}: the same particles (${JSON.stringify(options)})`);
    }
    // the 3D view: the same again, standing and at every moment of the show
    for (const time of [null, 0, 0.3, 0.9, 1.4, 2.2, 3.5]) assert.deepEqual(viewOf(objects, time), viewOf(loose, time), `${label}: the view at ${time}`);
    // the particles are still the object's own: its id, and the number of each point once
    const shown = computeParticles(objects, null);
    for (const o of objects.filter((x) => x.shade)) {
      const mine = shown.filter((p) => p.id === o.id);
      assert.deepEqual(mine.map((p) => p.index).sort((a, b) => a - b), localPoints(o).map((_, i) => i), `${label}: every point of ${o.id}`);
      // and each stands where the object without the shade has it
      const { shade, ...bare } = o;
      const plain = computeParticles(objects.map((x) => (x === o ? bare : x)), null).filter((p) => p.id === o.id);
      for (const p of mine) assert.deepEqual(p.pos, plain.find((q) => q.index === p.index).pos);
      const colours = new Map(bandsOf(o).flatMap((b) => b.indices.map((i) => [i, b.color])));
      for (const p of mine) assert.equal(hexOf(p.rgb), colours.get(p.index), `${label}: point ${p.index} has the colour of its band`);
    }
    assert.ok(!shown.some((p) => String(p.id).includes('~')), 'no particle says it belongs to a band');
    // the code says which family the object is in under its own name
    const { result } = runExport(objects);
    assert.ok(Object.keys(result.families).every((id) => objects.some((o) => o.id === id)), `${label}: ${Object.keys(result.families)}`);
  }
});

test('colours across a shape: the code writes what the bands share once, and all of an object is made together', () => {
  const turning = (shade) => scene(
    createGroup({ id: 'g', pos: [0.5, 3, 0.5], keys: [key(2, { pos: [0.5, 3, 0.5], rot: [0, 180, 0], ease: 'linear' })] }),
    createObject('star', { id: 'a', parent: 'g', pos: [2, 0, 0], shade }));
  const plain = generateCode(turning(undefined));
  const rainbow = generateCode(turning('rainbow-up'));
  assert.equal(rainbow.particles, plain.particles, 'as many particles as without');
  assert.equal(rainbow.parts.length, 1);
  assert.ok(rainbow.parts[0].chars < plain.parts[0].chars + 1200, `twelve colours cost ${rainbow.parts[0].chars - plain.parts[0].chars} characters`);
  const code = rainbow.parts[0].code;
  assert.equal(code.split('\nH(').length - 1, 1, 'one call for all its bands');
  assert.ok(code.includes('const H = (texture, l, o, q, s) =>'));
  assert.ok(!/\nT\(/.test(code), 'and none for a band by itself');
  for (const line of code.split('\n')) assert.ok(line.length <= LIMITS.width, line);
  // written as loose points, band by band, the pieces are there twelve times
  const loose = generateCode(asLoosePoints(turning('rainbow-up')));
  assert.ok(loose.parts.reduce((n, part) => n + part.chars, 0) > 2.5 * rainbow.parts[0].chars);
  // a shaded object that stands still while it waits is one family: nothing of it is made before or after something else
  const waiting = scene(createObject('heart', { id: 'a', shade: 'up', color2: '#0000ff', start: 1 }), createObject('circle', { id: 'b', start: 2, keys: [key(1, { pos: [3, 3, 3] })] }));
  const families = generateCode(waiting).families;
  assert.deepEqual(Object.keys(families).sort(), ['a', 'b']);
  assert.notEqual(families.a, families.b);
  // a big object is cut between two code blocks, and no particle is lost or doubled
  const big = scene(createObject('disc', { id: 'a', count: 600, shade: 'rainbow-out', start: 1, keys: [key(1, { pos: [3, 2, 0.5], rot: [0, 0, 90] }), key(2, { pos: [0.5, 2, 0.5], rot: [0, 0, 180] })] }));
  assert.deepEqual(callsOf(big), callsOf(asLoosePoints(big)));
  for (const limits of [{ maxChars: 6000, maxLines: 200 }, { maxChars: 2500, maxLines: 60 }]) {
    const { parts } = generateCode(big, limits);
    assert.ok(parts.length > (limits.maxChars > 3000 ? 1 : 5), `${parts.length} code blocks`);
    assert.ok(parts.every((part) => part.code.includes('\nH(')), 'every block has some of its bands');
    // every cut falls between two particles
    assert.deepEqual(callsOf(big, limits), callsOf(asLoosePoints(big)));
  }
});

test('colours across a shape: the page has the setting under Look', () => {
  const app = read('js/app.js');
  assert.ok(app.includes("obj.shape !== 'point' ? row('Colours', shade) : null"), 'a row "Colours" for every shape');
  assert.ok(/SHADES\.filter\(\(s\) => !s\.rainbow\)\.map\(\(s\) => h\('option', \{ value: s\.id \}, s\.name\)\)/.test(app));
  assert.ok(/SHADES\.filter\(\(s\) => s\.rainbow\)\.map\(\(s\) => h\('option', \{ value: s\.id \}, s\.name\)\)/.test(app));
  assert.ok(app.includes('o.color2 = partnerColor(o.color)'), 'two colours across a shape bring a second colour');
  assert.ok(app.includes('if (!on && o.shade && !shadeById(o.shade).rainbow) delete o.shade;'), 'and go with it');
  assert.ok(/Colours across a shape/.test(read('index.html').slice(read('index.html').indexOf('id="about-news"'))));
});
