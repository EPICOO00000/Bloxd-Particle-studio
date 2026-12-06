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
import { makeLink, readLink, payloadOf, sceneText, shareData, loadOf, HOME } from '../js/share.js';
import { SHADES, BANDS, RAINBOW_BANDS, isShade, shadeOf, alongOf, bandsOf, shaded, originOf, hueColor, partnerColor } from '../js/shades.js';
import {
  PICTURE_SIZES, PICTURE_COLOURS, SMALLEST_DOT, MANY_DOTS, blockSize, shrinkPicture, backgroundOf, hasBackground, shownDots, reducePicture,
  colourName, pictureSize, pictureObjects, pictureName,
} from '../js/picture.js';
import { MAX_POINTS } from '../js/deform.js';
import { PRESET_IDS, PRESET_GROUPS, FIRST_PRESET, BOX_MIN, BOX_MAX, BOX_DOTS, isPreset, presetName, presetColor, boxOf } from '../js/presets.js';
import { sceneTree, presetBox, sceneDuration, isGroup } from '../js/scene.js';
import { READY, READY_PLACE, readyObjects } from '../js/ready.js';
import { EXAMPLES } from '../js/examples-data.js';
import { bakeForm, morphNodes, joinNodes } from '../js/edits.js';
import { MAX_COUNT, CATEGORIES } from '../js/shapes.js';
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
    const more = options.target === 'world' ? '\ntick(1e9)' : options.target === 'function' ? `\npsPlay([10, 20, -30], ${options.facing || '[1, 0, 0]'})` : '';
    vm.runInNewContext(`var tick\n${part.code}${more}`, { thisPos: [ORIGIN[0], ORIGIN[1] + i, ORIGIN[2]], api: { playParticleEffect: (o) => got.push(JSON.parse(JSON.stringify(o))) } }, { timeout: 5000 });
    // (one of the game's own effects is no particle of the studio's)
    assert.equal(got.filter((call) => !call.presetId).length, part.particles, `part ${i + 1}: the number of particles it says`);
    calls.push(...got);
  });
  assert.equal(calls.filter((call) => !call.presetId).length, result.particles);
  assert.equal(calls.filter((call) => call.presetId).length, result.effects);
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

// ---------------------------------------------------------------- a picture becomes particles

/** A picture from rows of letters: every letter a colour of the table, anything else see-through; `grow`: every dot that many dots wide and high. */
const paint = (rows, table, grow = 1) => {
  const [w, h] = [rows[0].length * grow, rows.length * grow];
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = table[rows[Math.floor(y / grow)][Math.floor(x / grow)]];
      if (c) data.set([...c, 255], (y * w + x) * 4);
    }
  }
  return { width: w, height: h, data };
};
const INK = { R: [255, 0, 0], W: [255, 255, 255], K: [0, 0, 0], B: [0, 0, 255], G: [0, 200, 0] };
const FACE = ['WWWWWWWW', 'WWRRRRWW', 'WRWRRWRW', 'WRRRRRRW', 'WRKRRKRW', 'WRRKKRRW', 'WWRRRRWW', 'WWWWWWWW'];
/** The dots of a reduced picture as rows of the numbers of their colours ('.' where there is none). */
const rowsOf = (r) => Array.from({ length: r.height }, (_, y) => Array.from(r.cells.slice(y * r.width, (y + 1) * r.width), (n) => (n < 0 ? '.' : n)).join(''));

test('a picture: made smaller, and pixel art that was saved large is found', () => {
  const small = paint(FACE, INK);
  const big = paint(FACE, INK, 16);
  assert.equal(blockSize(big), 16, 'squares of 16 dots');
  assert.equal(blockSize(small), 1);
  assert.equal(blockSize(paint(['RR', 'RR'], INK, 3)), 6, 'one colour all over: as big as the picture');
  assert.equal(blockSize(paint(['RRB', 'RRB'], INK)), 1);
  assert.equal(blockSize(paint(['RB', 'BR'], INK, 6)), 6);
  // one dot out of place and it is no pixel art any more
  const spoilt = paint(FACE, INK, 16);
  spoilt.data.set([1, 2, 3, 255], (5 * spoilt.width + 7) * 4);
  assert.equal(blockSize(spoilt), 1);
  // made smaller by a whole number it is the small picture again, dot for dot
  const back = shrinkPicture(big, 8);
  assert.deepEqual([back.width, back.height], [8, 8]);
  assert.deepEqual(Array.from(back.data), Array.from(small.data));
  // a picture that is small enough stays as it is (a copy of it)
  const same = shrinkPicture(small, 8);
  assert.deepEqual(Array.from(same.data), Array.from(small.data));
  assert.notEqual(same.data, small.data);
  assert.deepEqual(Array.from(shrinkPicture(small, 48).data), Array.from(small.data));
  // the longer side decides, and the shape is kept
  const wide = { width: 200, height: 120, data: new Uint8ClampedArray(200 * 120 * 4).fill(255) };
  assert.deepEqual([shrinkPicture(wide, 24).width, shrinkPicture(wide, 24).height], [24, 14]);
  assert.deepEqual([shrinkPicture({ width: 3, height: 400, data: new Uint8ClampedArray(4800) }, 16).width, shrinkPicture({ width: 3, height: 400, data: new Uint8ClampedArray(4800) }, 16).height], [1, 16]);
  // a new dot is the average of what it covers: half red and half blue is purple
  const stripes = shrinkPicture(paint(['RB', 'RB'], INK), 1);
  assert.deepEqual(Array.from(stripes.data), [128, 0, 128, 255]);
  // see-through dots count for less: red next to nothing stays red, and is half solid
  const edge = shrinkPicture(paint(['R.', 'R.'], INK), 1);
  assert.deepEqual(Array.from(edge.data), [255, 0, 0, 128]);
  // by a number that is not whole: every new dot between its neighbours, nothing lost
  const three = shrinkPicture(paint(['RRRRBBBB'], INK), 3);
  assert.deepEqual([three.width, three.height], [3, 1]);
  assert.deepEqual(Array.from(three.data), [255, 0, 0, 255, 128, 0, 128, 255, 0, 0, 255, 255]);
});

test('a picture: what is behind it is left out, what is inside it stays', () => {
  const face = paint(FACE, INK);
  assert.deepEqual(backgroundOf(face), [255, 255, 255]);
  assert.ok(hasBackground(face));
  // no background: see-through corners, or corners that do not agree
  assert.equal(backgroundOf(paint(['.R.', 'RRR', '.R.'], INK)), null);
  assert.equal(backgroundOf(paint(['RW', 'BK'], INK)), null);
  assert.deepEqual(backgroundOf(paint(['RWW', 'WWW', 'WWW'], INK)), [255, 255, 255], 'three corners of four are enough');
  // a colour in the corners that the edge does not have: a picture that fills its frame keeps it
  const framed = paint(['WRRRRW', 'RRRRRR', 'RRRRRR', 'WRRRRW'], INK);
  assert.deepEqual(backgroundOf(framed), [255, 255, 255]);
  assert.ok(!hasBackground(framed));
  // shown: everything solid; with the background left out, only what the edge cannot reach
  assert.equal(shownDots(face).reduce((a, b) => a + b), 64);
  const cut = reducePicture(face, { background: true });
  assert.deepEqual(rowsOf(cut), ['........', '..0000..', '.020020.', '.000000.', '.010010.', '.001100.', '..0000..', '........']);
  assert.deepEqual(cut.palette, ['#ff0000', '#000000', '#ffffff'], 'the colour with the most dots first; the white of the eyes is still there');
  assert.equal(cut.count, 32);
  const whole = reducePicture(face, { background: false });
  assert.equal(whole.count, 64);
  assert.deepEqual(whole.palette, ['#ffffff', '#ff0000', '#000000']);
  // a background that is not quite even (a saved photo of a logo) goes all the same
  const noisy = paint(FACE, INK);
  for (let i = 0; i < 64; i++) if (noisy.data[i * 4 + 1] === 255) noisy.data.set([255 - (i % 7), 250 + (i % 5), 248 + (i % 6)], i * 4);
  assert.deepEqual(rowsOf(reducePicture(noisy, { background: true, colours: 3 })).map((row) => row.replace(/\d/g, '#')), rowsOf(cut).map((row) => row.replace(/\d/g, '#')));
  // see-through dots are never shown, and let the background in from where they are
  const holed = paint(['WWWWW', 'WRRRW', 'WR.RW', 'WRWRW', 'WRRRW', 'WWWWW'], INK);
  assert.deepEqual(rowsOf(reducePicture(holed, { background: true })), ['.....', '.000.', '.0.0.', '.0.0.', '.000.', '.....']);
  assert.deepEqual(rowsOf(reducePicture(holed)), ['00000', '01110', '01.10', '01010', '01110', '00000']);
  // a dot counts as see-through below half
  const faint = paint(['RR'], INK);
  faint.data[3] = 127;
  faint.data[7] = 128;
  assert.deepEqual(rowsOf(reducePicture(faint)), ['.0']);
  // nothing left: an empty picture, no colours
  const none = reducePicture(paint(['WW', 'WW'], INK), { background: true });
  assert.deepEqual([none.count, none.palette.length], [0, 0]);
});

test('a picture: its colours are brought down to a few', () => {
  // no more colours than asked for: they stay exactly what they are
  const flag = paint(['RRWWBB', 'RRWWBB', 'GGGGGK'], INK);
  const all = reducePicture(flag, { colours: 8 });
  assert.deepEqual(all.palette, ['#00c800', '#0000ff', '#ff0000', '#ffffff', '#000000']);
  assert.deepEqual(rowsOf(all), ['223311', '223311', '000004']);
  // fewer: every dot gets the nearest colour that is kept, and never more colours than asked for
  for (const colours of [1, 2, 3, 4]) {
    const r = reducePicture(flag, { colours });
    assert.ok(r.palette.length >= 1 && r.palette.length <= colours, `${colours}: ${r.palette}`);
    assert.equal(r.count, 18);
    assert.ok(r.cells.every((n) => n >= 0 && n < r.palette.length));
    assert.deepEqual([...new Set(r.cells)].sort(), r.palette.map((_, n) => n), 'every colour has a dot');
  }
  assert.deepEqual(reducePicture(flag, { colours: 1 }).palette.length, 1);
  // a soft picture: 256 colours come down to the number asked for, light stays light and dark stays dark
  const soft = { width: 64, height: 4, data: new Uint8ClampedArray(64 * 4 * 4) };
  for (let i = 0; i < 256; i++) soft.data.set([i, i, i, 255], i * 4);
  for (const colours of PICTURE_COLOURS) {
    const r = reducePicture(soft, { colours });
    assert.equal(r.palette.length, colours, `${colours} greys`);
    const light = r.palette.map((hex) => parseInt(hex.slice(1, 3), 16));
    for (let i = 0; i < 256; i++) {
      const mine = light[r.cells[i]];
      assert.ok(light.every((v) => Math.abs(v - i) >= Math.abs(mine - i) - 1), `grey ${i} has the nearest of ${light}`);
    }
    assert.ok(Math.max(...light) - Math.min(...light) > 255 - 2 * (256 / colours), 'from dark to light');
  }
  // the same picture always gives the same colours in the same order
  assert.deepEqual(reducePicture(soft, { colours: 6 }), reducePicture(soft, { colours: 6 }));
  // nonsense for the number of colours: the usual eight; at least one
  assert.equal(reducePicture(soft, { colours: 'many' }).palette.length, 8);
  assert.equal(reducePicture(soft, {}).palette.length, 8);
  assert.equal(reducePicture(soft, { colours: -3 }).palette.length, 1);
  // what the colours are called
  assert.deepEqual(['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ffffff', '#000000', '#7f7f7f', '#ffc0cb', '#8b4513', '#ffa500', '#800080'].map(colourName),
    ['Red', 'Green', 'Blue', 'Yellow', 'White', 'Black', 'Grey', 'Light pink', 'Brown', 'Orange', 'Purple']);
  assert.deepEqual(PICTURE_SIZES, [8, 12, 16, 24, 32, 48]);
  assert.deepEqual(PICTURE_COLOURS, [2, 3, 4, 6, 8, 12, 16]);
});

test('a picture: it is a group with an object of loose points for every colour, in files, links and code', async () => {
  const reduced = reducePicture(paint(FACE, INK), { background: true });
  const made = pictureObjects(reduced, { name: 'Face' });
  const [group, ...parts] = made.objects;
  assert.deepEqual([group.shape, group.name, group.open, group.parent], ['group', 'Face', false, null]);
  assert.deepEqual(group.pos, [0.5, 2.5, 0.5]);
  assert.deepEqual(group.scale, [1, 1, 1]);
  assert.equal(made.group, group.id);
  assert.equal(made.particles, 32);
  assert.deepEqual(parts.map((o) => [o.name, o.shape, o.count, o.color, o.color2, o.texture, o.size, o.parent === group.id, o.pos]), [
    ['Red', CLOUD, 26, '#ff0000', null, 'square_particle', 0.25, true, [0, 0, 0]],
    ['Black', CLOUD, 4, '#000000', null, 'square_particle', 0.25, true, [0, 0, 0]],
    ['White', CLOUD, 2, '#ffffff', null, 'square_particle', 0.25, true, [0, 0, 0]],
  ]);
  // every dot is a particle in the middle of its square: upright, facing the front, the top row at the top
  const black = parts[1].points;
  assert.deepEqual(black, [[-0.375, -0.125, 0], [0.375, -0.125, 0], [-0.125, -0.375, 0], [0.125, -0.375, 0]]);
  const everything = parts.flatMap((o) => o.points);
  assert.equal(new Set(everything.map(String)).size, 32, 'no two on one spot');
  assert.ok(everything.every((p) => p[2] === 0 && Math.abs(p[0]) <= 1 && Math.abs(p[1]) <= 1));
  // loading it changes nothing; a link brings it back; the code plays every dot in its colour
  const objects = scene(...made.objects);
  assert.deepEqual(scene(...JSON.parse(JSON.stringify(objects))), objects);
  const data = { objects, export: {}, code: null };
  const back = await readLink(payloadOf((await makeLink(data)).url));
  assert.equal(sceneText(back), sceneText(shareData(data)));
  const { calls } = runExport(objects);
  assert.equal(calls.length, 32);
  const seen = new Map();
  for (const call of calls) {
    const colour = hexOf(call.colorGradients[0].minColor);
    seen.set(colour, (seen.get(colour) || 0) + 1);
    assert.equal(call.texture, 'square_particle');
    assert.deepEqual([call.minSize, call.maxSize], [0.25, 0.25]);
  }
  assert.deepEqual([...seen].sort(), [['#000000', 4], ['#ff0000', 26], ['#ffffff', 2]]);
  // where the code puts them: around the group at [0.5, 2.5, 0.5]; the face is six dots of a quarter block wide and high
  // (the code writes places to a hundredth of a block)
  const at = calls.map((c) => c.pos1.map((v, k) => Number((v - ORIGIN[k]).toFixed(3))));
  assert.deepEqual([Math.min(...at.map((p) => p[0])), Math.max(...at.map((p) => p[0]))], [-0.12, 1.13]);
  assert.deepEqual([Math.min(...at.map((p) => p[1])), Math.max(...at.map((p) => p[1]))], [1.88, 3.13]);
  assert.ok(at.every((p) => p[2] === 0.5));
  // the 3D view shows the same dots
  assert.equal(computeParticles(objects, null).length, 32);

  // how big it stands: a dot is never smaller than a tenth of a block, so a fine picture is a big one
  assert.equal(SMALLEST_DOT, 0.1);
  assert.deepEqual(pictureSize({ width: 8, height: 8 }), { dot: 0.25, wide: 2, high: 2, scale: 1 });
  assert.deepEqual(pictureSize({ width: 16, height: 8 }), { dot: 0.125, wide: 2, high: 1, scale: 1 });
  assert.deepEqual(pictureSize({ width: 20, height: 20 }), { dot: 0.1, wide: 2, high: 2, scale: 1 });
  assert.deepEqual(pictureSize({ width: 24, height: 14 }), { dot: 0.1, wide: 2.4, high: 1.4, scale: 1.2 });
  assert.deepEqual(pictureSize({ width: 48, height: 48 }), { dot: 0.1, wide: 4.8, high: 4.8, scale: 2.4 });
  // a big one: the group is blown up, the particles are a hair bigger than the dots are apart, and all of it is above the ground
  const tall = { width: 30, height: 48, data: new Uint8ClampedArray(30 * 48 * 4) };
  for (let i = 0; i < 30 * 48; i++) tall.data.set(i % 30 < 15 ? [255, 0, 0, 255] : [0, 0, 255, 255], i * 4);
  const flagObjects = pictureObjects(reducePicture(tall), {});
  const [flagGroup, ...stripes] = flagObjects.objects;
  assert.deepEqual(flagGroup.scale, [2.4, 2.4, 2.4]);
  assert.equal(flagGroup.name, 'Picture');
  assert.ok(flagGroup.pos[1] - 2.4 >= 0.5, `its lowest dot is ${flagGroup.pos[1] - 2.4} above the ground`);
  assert.ok(stripes.every((o) => o.size === 0.1));
  // a colour with more dots than an object can have is several objects, each with a name of its own
  assert.equal(flagObjects.particles, 1440);
  assert.deepEqual(stripes.map((o) => [o.name, o.count, o.color]), [
    ['Blue', MAX_POINTS, '#0000ff'], ['Blue 2', 720 - MAX_POINTS, '#0000ff'], ['Red', MAX_POINTS, '#ff0000'], ['Red 2', 720 - MAX_POINTS, '#ff0000']]);
  assert.equal(runExport(scene(...flagObjects.objects)).calls.length, 1440);
  // two colours with the same name are told apart
  const greys = pictureObjects(reducePicture(paint(['AB'], { A: [120, 120, 120], B: [135, 135, 135] })), {});
  assert.deepEqual(greys.objects.slice(1).map((o) => o.name), ['Grey', 'Grey 2']);
  // where it goes can be said
  assert.deepEqual(pictureObjects(reduced, { pos: [4, 5, 6] }).objects[0].pos, [4, 5, 6]);

  // the name of the group comes from the name of the file
  assert.deepEqual(['my_face-01.png', 'C:\\pics\\Logo.final.PNG', '/home/me/a b.jpeg', '', '....png', '😀.png', 'été 2024.webp', `${'a'.repeat(80)}.gif`, '<i>x"y`.png'].map(pictureName),
    ['my face 01', 'Logo.final', 'a b', 'Picture', 'Picture', 'Picture', 'été 2024', 'a'.repeat(30), 'ixy']);
  assert.equal(MANY_DOTS, 600);
});

test('a picture: the page has the button and the window', () => {
  const html = read('index.html');
  const app = read('js/app.js');
  assert.ok(/<button id="add-picture"[^>]*>\+ A picture<\/button>/.test(html), 'the button is in Add');
  assert.ok(html.indexOf('id="add-text"') < html.indexOf('id="add-picture"') && html.indexOf('id="add-picture"') < html.indexOf('id="shape-search"'), 'under the text, above the shapes');
  for (const id of ['picture-dialog', 'picture-preview', 'picture-size', 'picture-colours', 'picture-background', 'picture-says', 'picture-add', 'picture-other', 'picture-file']) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  assert.ok(/<input type="file" id="picture-file" accept="image\/png,image\/jpeg,image\/gif,image\/webp,image\/bmp" hidden>/.test(html));
  assert.ok(html.includes('The picture stays on your computer: nothing is sent anywhere.'));
  assert.ok(app.includes('bindPicture();'));
  // the file is read in the page and nowhere else
  const bind = app.slice(app.indexOf('async function pictureDots'), app.indexOf('function bindUi()'));
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(bind), 'nothing is sent');
  assert.ok(/A picture becomes particles/.test(html.slice(html.indexOf('id="about-news"'))));
});

// ---------------------------------------------------------------- the game's own effects

test('game effects: every one of the game is known by its name', () => {
  assert.equal(PRESET_IDS.length, 121);
  assert.equal(new Set(PRESET_IDS).size, 121);
  assert.ok(PRESET_IDS.every((id) => /^[a-z][A-Za-z]+$/.test(id)), 'names as the game writes them');
  for (const id of ['aura', 'brainRot', 'stomp', 'mango', 'yellowFirecrackerSmall', 'defaultFirecrackerLarge', 'lightGrayFirecrackerSmall', 'mobTameSuccess', 'spawnCaughtMob',
    'speedInner', 'speedOuter', 'healingPulseOuter', 'xRayVisionInner', 'nightVisionOuter', 'boardShopSuccess']) assert.ok(isPreset(id), id);
  for (const no of ['Aura', 'explosion', '', null, undefined, 5, 'toString', 'constructor', 'glint']) assert.ok(!isPreset(no), String(no));
  assert.ok(isPreset(FIRST_PRESET));
  // the groups the page lists them in: every effect in exactly one, in the order of the game's list
  assert.deepEqual(PRESET_GROUPS.map((g) => [g.name, g.ids.length]), [['Firecrackers', 34], ['Potions and powers', 64], ['Mobs', 16], ['Others', 7]]);
  assert.deepEqual(PRESET_GROUPS.flatMap((g) => g.ids).sort(), PRESET_IDS.slice().sort());
  assert.deepEqual(PRESET_GROUPS[3].ids, ['brainRot', 'stomp', 'fertiliser', 'bonemeal', 'boardShopSuccess', 'aura', 'mango']);
  assert.ok(PRESET_GROUPS[1].ids.every((id, i) => id.endsWith(i % 2 ? 'Outer' : 'Inner')), 'inner and outer of each, side by side');
  // what they are called on the page: words, and every name once
  assert.deepEqual(['yellowFirecrackerLarge', 'lightGrayFirecrackerSmall', 'speedInner', 'xRayVisionOuter', 'mobTameSuccess', 'aura', 'brainRot', 'brainRotInner', 'spawnCaughtMob'].map(presetName),
    ['Yellow firecracker, large', 'Light grey firecracker, small', 'Speed, inner', 'X-ray vision, outer', 'Mob tame success', 'Aura', 'Brain rot', 'Brain rot, inner', 'Spawn caught mob']);
  assert.equal(new Set(PRESET_IDS.map(presetName)).size, 121);
  // the colour of the mark: a firecracker has its own
  assert.ok(PRESET_IDS.every((id) => /^#[0-9a-f]{6}$/.test(presetColor(id))));
  assert.equal(new Set(PRESET_GROUPS[0].ids.filter((id) => id.endsWith('Large')).map(presetColor)).size, 17, 'seventeen colours of firecracker');
  assert.equal(presetColor('redFirecrackerSmall'), presetColor('redFirecrackerLarge'));
  assert.notEqual(presetColor('speedInner'), presetColor('mobCatch'));
});

test('game effects: an effect is a single particle with a name of the game, in files, links, the 3D view and the code', async () => {
  const [fx] = scene(createObject('point', { id: 'e', preset: 'aura', pos: [0.5, 2, 0.5], scale: [1, 2, 1] }));
  assert.equal(fx.preset, 'aura');
  assert.equal(fx.shape, 'point');
  assert.deepEqual(scene(...JSON.parse(JSON.stringify([fx]))), [fx], 'loading it again changes nothing');
  // only a name the game knows, and only on a single particle
  assert.ok(!('preset' in scene({ shape: 'point', preset: 'explosion' })[0]));
  assert.ok(!('preset' in scene({ shape: 'point', preset: null })[0]));
  assert.ok(!('preset' in scene({ shape: 'heart', preset: 'aura' })[0]), 'a shape is made of particles');
  assert.ok(!('preset' in scene(createGroup({ id: 'g', preset: 'aura' }))[0]));
  for (const shape of ['point', 'heart']) assert.ok(!('preset' in scene({ shape })[0]), 'an object without one has no such field');
  // a link carries it
  const data = { objects: [fx], export: {}, code: null };
  const back = await readLink(payloadOf((await makeLink(data)).url));
  assert.equal(back.objects[0].preset, 'aura');
  assert.equal(sceneText(back), sceneText(shareData(data)));

  // the box it plays in: around where it stands, its `scale` in blocks; never nothing, never huge, never turned
  assert.deepEqual(presetBox(sceneTree([fx]), fx), { centre: [0.5, 2, 0.5], half: [0.5, 1, 0.5] });
  assert.deepEqual(boxOf({ scale: [0, -3, 500] }), [BOX_MIN, 3, BOX_MAX]);
  const turned = scene({ ...fx, rot: [0, 45, 30] })[0];
  assert.deepEqual(presetBox(sceneTree([turned]), turned), { centre: [0.5, 2, 0.5], half: [0.5, 1, 0.5] });
  // in a group: where the group puts it, as big as the group makes a block
  const grouped = scene(createGroup({ id: 'g', pos: [3, 1, 0], scale: [2, 2, 2], rot: [0, 90, 0] }), createObject('point', { id: 'e', parent: 'g', preset: 'mango', pos: [1, 0, 0] }));
  const box = presetBox(sceneTree(grouped), grouped[1]);
  assert.deepEqual(box.half.map((v) => Number(v.toFixed(6))), [1, 1, 1]);
  const ring = scene(grouped[0], createObject('point', { id: 'p', parent: 'g', pos: [1, 0, 0] }));
  assert.deepEqual(box.centre.map((v) => Number(v.toFixed(6))), computeParticles(ring, null)[0].pos.map((v) => Number(v.toFixed(6))), 'where a particle at that place would be');

  // the 3D view: a mark in the middle and dots at the corners and edges of the box, standing or playing
  assert.equal(BOX_DOTS.length, 21);
  assert.deepEqual(BOX_DOTS[0], [0, 0, 0]);
  assert.equal(BOX_DOTS.filter((d) => d.every((v) => Math.abs(v) === 0.5)).length, 8, 'eight corners');
  for (const time of [null, 0, 2, 50]) {
    const shown = computeParticles([fx], time);
    assert.equal(shown.length, 21, `at ${time}`);
    assert.ok(shown.every((p) => p.id === 'e'));
    assert.deepEqual(shown.map((p) => p.index), BOX_DOTS.map((_, i) => i));
    assert.deepEqual(shown[0].pos, [0.5, 2, 0.5]);
    assert.deepEqual([Math.min(...shown.map((p) => p.pos[1])), Math.max(...shown.map((p) => p.pos[1]))], [1, 3]);
    assert.deepEqual([Math.min(...shown.map((p) => p.pos[0])), Math.max(...shown.map((p) => p.pos[0]))], [0, 1]);
  }
  assert.equal(computeParticles(scene({ ...fx, hidden: true }), null).length, 0);

  // the code: the game is asked for the effect by its name, in that box; no particle of the studio's stands for it
  for (const [target, at] of [['block', ORIGIN], ['world', [0, 0, 0]]]) {
    const { result, calls } = runExport([fx], { target });
    assert.deepEqual([result.particles, result.effects, result.parts.length], [0, 1, 1]);
    assert.deepEqual(calls, [{ presetId: 'aura', pos1: [at[0], at[1] + 1, at[2]], pos2: [at[0] + 1, at[1] + 3, at[2] + 1] }], target);
  }
  // played by a function: around the place it is given, and turned with the scene about the middle of the block
  const mixed = scene(createObject('point', { id: 'e', preset: 'aura', pos: [2.5, 2, 0.5], scale: [1, 2, 1] }), createObject('point', { id: 'p', pos: [2.5, 2, 0.5] }));
  for (const facing of ['[0, 0, 1]', '[1, 0, 0]', '[0, 1, 0]', 'null']) {
    const { calls } = runExport(mixed, { target: 'function', facing });
    assert.equal(calls.length, 2);
    const [effect, particle] = [calls.find((c) => c.presetId), calls.find((c) => !c.presetId)];
    assert.deepEqual(Object.keys(effect), ['presetId', 'pos1', 'pos2']);
    const middle = effect.pos1.map((v, k) => (v + effect.pos2[k]) / 2);
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(middle[k] - particle.pos1[k]) < 1e-9, `${facing}: the box is around where a particle at that place is`);
    assert.deepEqual(effect.pos2.map((v, k) => Number((v - effect.pos1[k]).toFixed(9))), [1, 2, 1], 'and keeps its sides');
  }
  // next to particles: counted apart, and said in the first line
  const both = runExport(scene(fx, createObject('circle', { id: 'c', count: 5 }), createObject('circle', { id: 't', count: 5, start: 1 })));
  assert.deepEqual([both.result.particles, both.result.effects], [10, 1]);
  assert.equal(both.calls.length, 11);
  assert.equal(both.calls.filter((c) => c.presetId).length, 1);
  assert.match(both.result.parts[0].code, /^\/\/ Bloxd Particle Studio: 10 particles and 1 game effect\. /);
  assert.match(runExport([fx]).result.parts[0].code, /^\/\/ Bloxd Particle Studio: 1 game effect\. Click the block to play\.\n/);
  assert.ok(!runExport([fx]).result.parts[0].code.includes('const P = '), 'no helper for particles when there are none');
  // timing is the game's: with a start, keys or repeats it is still played once, at the click, where it starts
  const late = scene({ ...fx, start: 2, repeat: 3, keys: [key(1, { pos: [5, 5, 5] })] });
  assert.deepEqual(runExport(late).calls, runExport([fx]).calls);
  // hidden: not played
  assert.deepEqual(runExport(scene({ ...fx, hidden: true })).calls, []);
  // many of them: every one is played, in as many code blocks as it takes, and none is lost at a cut
  const many = scene(...PRESET_IDS.map((id, i) => createObject('point', { id: `e${i}`, preset: id, pos: [i, 2, 0.5] })));
  const all = runExport(many, { maxChars: 1500, maxLines: 40 });
  assert.ok(all.result.parts.length > 3, `${all.result.parts.length} code blocks`);
  assert.deepEqual(all.calls.map((c) => c.presetId), PRESET_IDS);
  assert.equal(all.result.effects, 121);
  // a scene without effects is written as it always was: no helper for them
  const plain = generateCode(scene(createObject('heart', { id: 'a' }), createObject('circle', { id: 'b', start: 1 })));
  assert.equal(plain.effects, 0);
  assert.ok(!plain.parts[0].code.includes('const E = ') && !plain.parts[0].code.includes('presetId'));
});

test('game effects: the page has the button, the list of effects and the box', () => {
  const html = read('index.html');
  const app = read('js/app.js');
  assert.ok(/<button id="add-effect"[^>]*>\+ A game effect<\/button>/.test(html), 'the button is in Add');
  assert.ok(html.indexOf('id="add-picture"') < html.indexOf('id="add-effect"') && html.indexOf('id="add-effect"') < html.indexOf('id="shape-search"'));
  assert.ok(app.includes("$('#add-effect').onclick = addEffect;"));
  assert.ok(app.includes("node.preset ? [headOf(node), effectSection(), placeSection(node), arrangeSection(nodes), arraySection(nodes)]"), 'its settings: which effect, where, and nothing about looks or time');
  assert.ok(app.includes("if (node.preset) return 'A game effect plays when the block is clicked, where it stands: it has no keys.';"));
  assert.ok(app.includes('What it looks like is in the game and nowhere else: the studio marks the box.'), 'the page says that it cannot show it');
  assert.ok(/The game&rsquo;s own effects/.test(html.slice(html.indexOf('id="about-news"'))));
});

// ---------------------------------------------------------------- ready-made effects

test('ready-made effects: each is a small finished group that fits one code block', () => {
  assert.equal(READY.length, 22);
  for (const key of ['id', 'name']) assert.equal(new Set(READY.map((e) => e[key])).size, READY.length, `every ${key} once`);
  for (const wanted of ['explosion', 'fireworks', 'level-up', 'healing', 'teleport', 'slash', 'rain', 'snow']) assert.ok(READY.some((e) => e.id === wanted), wanted);
  assert.ok(!READY.some((e) => EXAMPLES.some((ex) => ex.name === e.name)), 'none is called like an example scene');
  assert.equal(readyObjects('nothing'), null);
  assert.equal(readyObjects(undefined), null);
  for (const effect of READY) {
    const say = (what) => `${effect.name}: ${what}`;
    assert.ok(/^[a-z][a-z-]*$/.test(effect.id) && /^[A-Z]/.test(effect.name) && /^#[0-9a-f]{6}$/.test(effect.color), say('id, name and colour'));
    assert.ok(effect.about.length > 20 && effect.about.length <= 80 && effect.about.endsWith('.'), say('a few words about it'));
    const objects = readyObjects(effect.id);
    // one group that holds everything, standing on the code block
    const [group, ...rest] = objects;
    assert.ok(isGroup(group) && !group.parent, say('the group comes first'));
    assert.equal(group.name, effect.name);
    assert.deepEqual(group.pos, READY_PLACE);
    assert.deepEqual([group.rot, group.scale, group.start, group.keys], [[0, 0, 0], [1, 1, 1], 0, []], say('the group itself is plain: what moves is inside'));
    const tree = sceneTree(objects);
    assert.ok(rest.length >= 1 && rest.every((o) => tree.chainOf(o).includes(group)), say('everything else is inside it'));
    assert.ok(rest.every((o) => !o.hidden && o.name && o.name !== 'Group' && o.name !== 'Particle'), say('everything has a name of its own and is shown'));
    assert.equal(new Set(objects.filter((o) => o.parent === group.id).map((o) => o.name)).size, objects.filter((o) => o.parent === group.id).length, say('no name twice in the group'));
    // it is what the studio would save: loading it again changes nothing
    assert.deepEqual(scene(...JSON.parse(JSON.stringify(objects))), objects, say('sound'));
    // new every time: dropped in twice, the two do not share anything
    const again = readyObjects(effect.id);
    assert.ok(!again.some((o) => objects.some((x) => x.id === o.id)), say('ids of its own each time'));
    const strip = (list) => { const ids = new Map(list.map((o, i) => [o.id, i])); return list.map((o) => ({ ...o, id: ids.get(o.id), parent: o.parent ? ids.get(o.parent) : null })); };
    assert.deepEqual(strip(again), strip(objects), say('and the same apart from the ids'));
    assert.equal(scene(...objects, ...again).length, objects.length * 2);
    // small: one code block, a few hundred particles, a few seconds
    const { result, calls } = runExport(objects);
    assert.equal(result.parts.length, 1, say('one code block'));
    assert.ok(result.particles >= 40 && result.particles <= 260, say(`${result.particles} particles`));
    assert.equal(result.effects, 0);
    const seconds = sceneDuration(objects);
    assert.ok(seconds >= 0.4 && seconds <= 6.01, say(`${seconds} seconds`));
    assert.ok(calls.every((c) => [...c.pos1, ...c.pos2].every(Number.isFinite)));
    // all of it is there to see at some moment, and nothing at the end
    const seen = new Set();
    for (let i = 0; i <= 60; i++) for (const p of computeParticles(objects, (seconds * i) / 60)) if (p.alpha > 0.5) seen.add(p.id.split('~')[0]);
    for (const o of rest) if (!isGroup(o)) assert.ok(seen.has(o.id), say(`${o.name} shows`));
    assert.equal(computeParticles(objects, seconds + 0.5).filter((p) => p.alpha > 0.01).length, 0, say('over when its time is up'));
    // within reach of the block: nothing flies off further than 10 blocks (the rockets go highest)
    let far = 0;
    for (let i = 0; i <= 30; i++) for (const p of computeParticles(objects, (seconds * i) / 30)) far = Math.max(far, dist(p.pos, [0.5, 1, -0.5]));
    assert.ok(far < 10, say(`reaches ${far.toFixed(1)} blocks`));
    // the other ways to run it play the same number of particles
    assert.equal(runExport(objects, { target: 'world' }).calls.length, result.particles, say('World Code'));
    assert.equal(runExport(objects, { target: 'function' }).calls.length, result.particles, say('a function'));
  }
  // they fly by themselves: only the runes of the magic circle travel between keys
  const keyed = READY.filter((e) => readyObjects(e.id).some((o) => o.keys.length)).map((e) => e.id);
  assert.deepEqual(keyed, ['magic-circle']);
  // the things the studio got lately are used: own text, colours across a shape
  assert.deepEqual(READY.filter((e) => readyObjects(e.id).some((o) => o.shape === TEXT)).map((e) => e.id), ['level-up', 'pickup', 'countdown']);
  assert.deepEqual(READY.filter((e) => readyObjects(e.id).some((o) => o.shade)).map((e) => e.id), ['confetti']);
});

test('ready-made effects: two in one scene, a link carries them, and the page lists them under Examples', async () => {
  // two effects in one scene (the second moved aside, as the page does it) are played as the two alone
  const a = readyObjects('explosion');
  const b = readyObjects('healing');
  b[0].pos[0] += 4;
  const both = scene(...a, ...b);
  assert.equal(generateCode(both).particles, generateCode(a).particles + generateCode(b).particles);
  assert.equal(sceneDuration(both), Math.max(sceneDuration(a), sceneDuration(b)));
  const data = { objects: both, export: {}, code: null };
  const back = await readLink(payloadOf((await makeLink(data)).url));
  assert.equal(sceneText(back), sceneText(shareData(data)));

  const app = read('js/app.js');
  const html = read('index.html');
  assert.ok(app.includes("import { READY, readyObjects } from './ready.js';"));
  assert.ok(app.includes("h('div', { class: 'menu-grid' }, READY.map(chip)),"), 'the effects are in the menu of Examples');
  assert.ok(app.includes("'data-ready': effect.id, title: effect.about,"));
  assert.ok(app.includes('onclick: () => { close(); addReady(effect); },'));
  const add = app.slice(app.indexOf('function addReady(effect) {'), app.indexOf('const saveFile = '));
  assert.ok(add.includes('state.objects.push(...objects);') && !add.includes('beginScene'), 'it goes into the scene that is open');
  assert.ok(add.includes('group.name = uniqueName(state.objects, group.name);'));
  assert.ok(add.includes('state.selection = [group.id];') && add.includes('togglePlay();'), 'selected, and played at once');
  assert.ok(add.includes('state.objects.length + objects.length > MAX_OBJECTS'), 'not into a scene that is full');
  assert.equal(readyObjects('rain')[0].open, false, 'one line in the Scene list: the group comes closed');
  // Undo while it plays (an effect that was dropped in plays at once): playing is stopped before the scene is put back,
  // while the settings on the right still belong to what is there
  const restore = app.slice(app.indexOf('function restore(json) {'), app.indexOf('function undo() {'));
  assert.ok(restore.includes('stopPlaying();') && restore.indexOf('stopPlaying();') < restore.indexOf('state.objects = '), 'Undo stops the show first');
  assert.ok(html.includes(`<b>Examples</b> has ${READY.length} finished effects to drop into your scene and change`), 'the About window says how many');
  assert.ok(read('css/style.css').includes('.menu-grid {'));
});

// ---------------------------------------------------------------- the page on a phone

test('the page on a phone: one screen, the 3D view in sight, one part at a time, and words for fingers', () => {
  const css = read('css/style.css');
  const app = read('js/app.js');
  const html = read('index.html');
  // the small screen: a grid as high as the window that never scrolls; the bar slides sideways; the parts are sheets
  const from = css.indexOf('@media (max-width: 900px) {\n  html { overflow: hidden; }');
  assert.ok(from > 0, 'the rules for a small screen');
  const small = css.slice(from, css.indexOf('@keyframes sheet-up'));
  assert.ok(/body \{\s*display: grid;[^}]*height: 100dvh; overflow: hidden;/.test(small), 'the page is as high as the window and does not scroll');
  assert.ok(small.includes('.tools, .actions { flex-wrap: nowrap;') && small.includes('overflow-x: auto;'), 'the two rows of the bar slide sideways');
  assert.ok(!/mask-image/.test(small), 'no mask on the bar: it would hide the menu of Examples that hangs from it');
  assert.ok(small.includes('#examples-menu { position: fixed;'), 'the menu lies over the page, not inside the sliding row');
  assert.ok(/#left, #inspector \{\s*grid-area: 4 \/ 1 \/ 5 \/ 3;[^}]*height: 46dvh; overflow-y: auto;/.test(small), 'a part is a sheet under the 3D view that scrolls by itself');
  assert.ok(small.includes('.stage { grid-area: 2 / 1 / 3 / 2; min-height: 120px; }'), 'the 3D view keeps a height');
  assert.ok(small.includes('(orientation: landscape) and (max-height: 560px)') && small.includes('grid-area: 2 / 2 / 5 / 3;'), 'held sideways the part stands beside the 3D view');
  assert.ok(small.includes('#play { order: -3; }') && small.includes('#export { order: -4; }'), 'what is used most comes first in the rows');
  // (the slide-in moves up and down only: a move to the side would make the page wider, and a phone zooms out then)
  assert.ok(css.includes('@keyframes sheet-up { from { transform: translateY(48px); opacity: 0.4; } }') && !css.includes('translateX(48px)'));
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce) { #left, #inspector { animation: none !important; } }'));
  // the wide window is as it was: the bar in one row down to 1150 px
  assert.ok(css.includes('.tools, .actions { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }'));

  // one part at a time
  const one = app.slice(app.indexOf('function onePanel(keepOpen = null) {'), app.indexOf('function measureAddPart() {'));
  assert.ok(one.includes('if (!isSmall()) return;'), 'only on a small screen');
  assert.ok(one.includes('if (slides(panel.id) !== slides(stays) && window.innerHeight >= ROOMY) continue;'), 'a high window keeps the timeline with one part');
  assert.ok(one.includes('keep(`panel.${panel.id}`, false);'), 'and the page remembers it');
  const show = app.slice(app.indexOf('function showPanel(id, on = !shown[id]) {'), app.indexOf('function panelOfKey(e) {'));
  assert.ok(show.includes('if (on) onePanel(id);') && show.indexOf('if (on) onePanel(id);') < show.indexOf('applyPanels();'), 'opening one shuts the others first');
  assert.ok(app.includes("window.matchMedia('(max-width: 900px)').addEventListener('change', () => { onePanel(); applyPanels(); });"), 'also when the window gets narrow');

  // fingers: the line in the 3D view, the switch for several, the list of what fingers do
  assert.ok(html.includes('<div class="hint" id="hint">'));
  assert.ok(html.includes('<button id="several" type="button" aria-pressed="false"'), 'the switch is on the page');
  assert.ok(html.indexOf('id="several"') < html.indexOf('id="group"') && html.indexOf('id="several"') > html.indexOf('id="cat-scene"'), 'above the Scene list, next to Group');
  assert.ok(css.includes('#several { display: none; }') && css.includes('body.touch #several { display: inline-block; }'), 'in sight where a finger points');
  assert.ok(app.includes("let byFinger = window.matchMedia('(pointer: coarse)').matches;"));
  assert.ok(app.includes("if (e.pointerType === 'touch' && !byFinger) pointerIs(true);") && app.includes("else if (e.pointerType === 'mouse' && byFinger) pointerIs(false);"), 'it follows what was used last');
  assert.ok(app.includes("? ['One finger turns the view \\u00b7 two fingers slide and zoom \\u00b7 tap to select']"), 'the line speaks of fingers');
  assert.ok(app.includes('const howClicked = (e) => ({ add: e.ctrlKey || e.metaKey || several, range: e.shiftKey });'), 'Several adds in the list');
  assert.ok(app.includes('onPick: (id, how = {}) => pick(id, { ...how, add: !!how.add || several }),'), 'and in the 3D view');
  assert.ok(app.includes("if (!shown.scene) setSeveral(false);") && app.includes('if (!finger) setSeveral(false);'), 'never on out of sight');
  assert.ok(app.includes("byFinger ? category('fingers', 'With your fingers', ["), 'what fingers do is listed where the keyboard is');
  assert.ok(read('js/viewport.js').includes("gizmo.setSize(window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 1.25 : 0.9);"), 'bigger arrows for a finger');
  assert.ok(html.includes('<li><b>Phones and tablets.</b> The page is one screen:'), 'the About window says what there is');
});

// ---------------------------------------------------------------- the card of a link

test('the card of a link: a title, words and a picture that a chat can fetch', () => {
  const html = read('index.html');
  const meta = (key) => (new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)">`).exec(html) || [])[1];
  assert.equal(meta('og:type'), 'website');
  assert.equal(meta('og:url'), HOME);
  assert.equal(meta('og:image'), `${HOME}docs/card.png`, 'a whole address: a card cannot follow a path');
  assert.equal(meta('twitter:card'), 'summary_large_image');
  assert.ok(meta('og:title').startsWith('Bloxd Particle Studio') && meta('og:title').length <= 60);
  assert.ok(meta('og:description').length >= 80 && meta('og:description').length <= 200);
  assert.ok(meta('og:image:alt').length > 20);
  assert.ok(/^#[0-9a-f]{6}$/.test(meta('theme-color')));
  // the picture is there, a PNG of the size the page says
  const png = fs.readFileSync(new URL('../docs/card.png', import.meta.url));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [Number(meta('og:image:width')), Number(meta('og:image:height'))]);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.ok(png.length < 1024 * 1024, 'light enough for a chat to fetch');
  // only the page on the web has a card: the single file has no address
  const web = html.slice(html.indexOf('<!-- web only: start'), html.indexOf('<!-- web only: end -->'));
  assert.ok(web.includes('property="og:image"'));
  assert.ok(!read('START-HERE.html').includes('og:image'));
});

test('game effects: nothing treats an effect as a shape, and time has no hold on it', () => {
  const fx = createObject('point', { id: 'e', preset: 'aura', pos: [0.5, 2, 0.5] });
  const heart = createObject('heart', { id: 'h', count: 12, pos: [3, 2, 0.5] });
  const dot = createObject('point', { id: 'p', pos: [5, 2, 0.5] });
  const all = scene(fx, heart, dot);
  // Morph and Join are for shapes: an effect stays what it is, whichever way round it is selected
  for (const ids of [['e', 'h'], ['h', 'e'], ['e', 'p']]) {
    const before = JSON.stringify(all);
    assert.match(morphNodes(all, ids).error, /^A game effect cannot be morphed/);
    assert.match(joinNodes(all, ids).error, /^A game effect cannot be joined/);
    assert.equal(JSON.stringify(all), before, 'and nothing was changed on the way');
  }
  assert.ok(!joinNodes(all, ['h', 'p']).error, 'the others still join');
  const app = read('js/app.js');
  assert.ok(app.includes('picked.every((n) => !isGroup(n) && !n.preset) ? picked : null'), 'the page does not offer the morph');
  assert.ok(app.includes("nodes.every((n) => !isGroup(n) && !n.preset) ? h('button', { onclick: joinSelected,"), 'nor the join');

  // the length of the scene: an effect is played at the click, so neither its own start nor that of a group puts it later
  const alone = sceneDuration(scene(fx));
  assert.ok(alone > 0);
  assert.equal(sceneDuration(scene({ ...fx, start: 7 })), alone);
  assert.equal(sceneDuration(scene({ ...fx, repeat: 4, every: 3 })), alone);
  assert.equal(sceneDuration(scene(createGroup({ id: 'g', start: 5, repeat: 3, every: 2 }), { ...fx, parent: 'g' })), alone);
  assert.ok(sceneDuration(scene({ ...dot, start: 7 })) > alone + 6, 'a particle of the studio does wait');
  // the timeline: its row is no bar to drag, and says why
  assert.ok(app.includes("if (!o || o.preset) return; // (one of the game's own effects plays at the click: it cannot wait)"));
  assert.ok(app.includes('const start = fx ? 0 : tr.span(node).start;'));
  const timeline = read('js/timeline.js');
  assert.ok(timeline.includes("r.span.title = data.fx ? 'A game effect plays when the block is clicked. It cannot wait, move or repeat: the game plays it once, at once.'"));
  assert.ok(timeline.includes('r.end.hidden = !!data.group || !!data.fx;'));
  assert.ok(read('css/style.css').includes('.tl-row.fx .tl-span {'));
  assert.ok(app.includes('`${node.name} is a game effect: the game plays it when the block is clicked. It cannot wait, move or repeat.`'));
  // it is counted as an effect and never as a particle (the Array category says what its copies cost)
  assert.ok(app.includes('if (tr.isHidden(leaf) || leaf.preset) continue;'));
  assert.ok(app.includes("effects ? plural(effects, 'game effect') : ''"));
});

test('the guide: the README tells of what is new, shows it, and every link in it leads somewhere', () => {
  const readme = read('README.md');
  const flat = readme.replace(/\s+/g, ' ');
  const app = read('js/app.js');
  // a part for each, and its picture
  for (const [heading, picture] of [
    ['Your own text', 'docs/text.png'], ['Colours across a shape', null], ['A picture becomes particles', 'docs/picture.png'],
    ["The game's own effects", 'docs/effect.png'], ['Ready-made effects', 'docs/ready.png'], ['Phones and tablets', 'docs/phone.png'],
  ]) {
    assert.ok(readme.includes(`\n### ${heading}\n`), `the README has the part "${heading}"`);
    if (picture) {
      assert.ok(readme.includes(`](${picture})`), `and shows ${picture}`);
      assert.ok(fs.statSync(new URL(picture, root)).size > 10000, `${picture} is there`);
    }
  }
  // every picture it shows is there, and has words for who cannot see it
  for (const [, words, file] of readme.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
    assert.ok(words.length > 30, `${file} is described`);
    assert.ok(fs.statSync(new URL(file, root)).size > 10000, `${file} is there`);
  }
  // a link to a part of the page leads to a heading (the name GitHub gives it)
  const slug = (heading) => heading.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');
  const headings = new Set([...readme.matchAll(/^#{1,4} (.+)$/gm)].map((m) => slug(m[1])));
  const links = [...readme.matchAll(/\]\(#([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 30, `${links.length} links inside the page`);
  for (const to of links) assert.ok(headings.has(to), `a link leads to #${to}, which is no heading of the README`);
  // and a link to a file leads to a file
  for (const [, to] of readme.matchAll(/\]\((?!https?:|#|mailto:)([^)#]+)(?:#[^)]*)?\)/g)) assert.ok(fs.existsSync(new URL(to, root)), `the README links to ${to}, which is not there`);

  // the numbers and the names are the ones of the code
  assert.ok(flat.includes(`or drop one of ${READY.length} [ready-made effects]`));
  assert.ok(flat.includes(`lists ${READY.length} finished effects under **Add to your scene**`));
  const table = readme.slice(readme.indexOf('### Ready-made effects'), readme.indexOf('### Examples'));
  for (const effect of READY) assert.ok(table.includes(`| ${effect.name} |`), `the README names the effect ${effect.name}`);
  const costs = READY.map((effect) => generateCode(readyObjects(effect.id)).particles);
  assert.ok(flat.includes(`An effect has ${Math.min(...costs)} to ${Math.max(...costs)} particles and fits one code block.`), `${Math.min(...costs)} to ${Math.max(...costs)} particles`);
  assert.ok(flat.includes(`Bloxd has ${PRESET_IDS.length} finished effects of its own`));
  const [crackers, potions, mobs, others] = PRESET_GROUPS.map((group) => group.ids.length);
  assert.ok(flat.includes(`${crackers} firecrackers (a small and a large one in ${crackers / 2} colours), ${potions} for potions and powers, ${mobs} for mobs (taming, feeding, catching, spawners) and ${others} others.`));
  assert.ok(flat.includes(`from ${BOX_MIN} to ${BOX_MAX} blocks a side`));
  assert.ok(flat.includes(`up to ${MAX_TEXT} letters and signs`));
  assert.ok(flat.includes(`only a text of up to ${MAX_OUTLINED} letters can have them`));
  const signs = [];
  for (let c = 33; c < 0x2700; c++) {
    const ch = String.fromCodePoint(c);
    if (ch === ch.toUpperCase() && canWrite(ch)) signs.push(ch);
  }
  assert.ok(flat.includes(`It writes ${signs.length} letters and signs: A to Z, ${signs.filter((ch) => /\p{L}/u.test(ch) && !/[A-Z]/.test(ch)).length} capitals with accents`));
  const marks = /the digits, and `([^`]+)`\./.exec(flat)[1].split(' ');
  assert.deepEqual([...marks].sort(), signs.filter((ch) => !/[\p{L}\d]/u.test(ch)).sort(), 'the marks a text can have');
  const written = /\| Written \| ([^|]+) \|/.exec(readme)[1].toLowerCase();
  for (const style of TEXT_STYLES) assert.ok(written.includes(style.name.replace(' (3D)', '').toLowerCase().replace(/^around a ring$/, 'around a ring in 3d')), `the README names the way of writing "${style.name}"`);
  const colours = readme.slice(readme.indexOf('### Colours across a shape'), readme.indexOf('### A picture becomes particles')).toLowerCase().replace(/\s+/g, ' ');
  for (const shade of SHADES) assert.ok(colours.includes(shade.name.replace(/^Rainbow: /, '').toLowerCase()), `the README names the colours "${shade.name}"`);
  assert.ok(colours.includes(`${BANDS} bands of one colour each (${RAINBOW_BANDS} for a rainbow)`));
  assert.ok(flat.includes(`from ${PICTURE_SIZES[0]} to ${PICTURE_SIZES[PICTURE_SIZES.length - 1]}, or "as it is"`));
  assert.ok(flat.includes(`how many colours are kept, from ${PICTURE_COLOURS[0]} to ${PICTURE_COLOURS[PICTURE_COLOURS.length - 1]}.`));
  assert.ok(flat.includes(`warns above ${MANY_DOTS}.`));
  // the groups of tabs, as the picker has them
  const groups = new Function(`return ${/const TAB_GROUPS = (\[[\s\S]*?\n\]);/.exec(app)[1]};`)();
  const own = { fav: 'Favourites', lately: 'Used lately' };
  const tabName = (id) => own[id] || CATEGORIES.find((cat) => cat.id === id).name;
  for (const group of groups) assert.ok(readme.includes(`| **${group.name}** | ${group.tabs.map(tabName).join(', ')} |`), `the README lists the tabs of ${group.name}: ${group.tabs.map(tabName).join(', ')}`);
  assert.ok(flat.includes(`up to ${/const FAV_MAX = (\d+);/.exec(app)[1]} of them`));
  assert.ok(flat.includes(`lists the ${/const LATELY_MAX = (\d+);/.exec(app)[1]} shapes you added last`));
  // the files
  for (const file of ['js/writing.js', 'js/shades.js', 'js/picture.js', 'js/presets.js', 'js/ready.js', 'tests/extras.test.mjs']) {
    assert.ok(readme.includes(`| \`${file}\` | `), `the README lists ${file}`);
    assert.ok(fs.existsSync(new URL(file, root)));
  }
  assert.ok(fs.existsSync(new URL('tools/tests-workflow.yml', root)) && readme.includes('`tools/tests-workflow.yml`'));
});
