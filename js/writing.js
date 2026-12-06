// A text of the visitor's own as particles: "+ Write your own text" in Add.
//
// The letters are the stroke letters of the Words tab (shapes-vocab.js): the
// capitals with their accents, the digits and a handful of marks. The ways of
// writing are the ones the Words tab has under its headings: in a line, in
// outline letters, on an arch, in a valley, on a wave, round a circle,
// downwards, and around a ring in 3D (shapes-bent.js, shapes-words.js). A
// capital letter is one block high at size 1, however long the text is.
//
// Pure maths (no DOM): the form 'own:text' of js/forms.js gets its points here.

import { parsePath, placeDrawing, joinDrawings, drawingNet, spreadPoints } from './shape-kit.js';
import { unpack as vocabFile } from './shapes-vocab.js';
import { unpack as wordsFile } from './shapes-words.js';
import { unpack as bentFile } from './shapes-bent.js';

/** A text has at most this many letters and signs, the spaces between its words included. */
export const MAX_TEXT = 40;

/** How a text can be written: what the particles of its letters stand on. */
export const TEXT_STYLES = [
  { id: 'line', name: 'In a line' },
  { id: 'outline', name: 'In outline letters' },
  { id: 'arch', name: 'On an arch' },
  { id: 'valley', name: 'In a valley' },
  { id: 'wave', name: 'On a wave' },
  { id: 'circle', name: 'Round a circle' },
  { id: 'down', name: 'Downwards' },
  { id: 'ring', name: 'Around a ring (3D)' },
];
export const isTextStyle = (id) => TEXT_STYLES.some((style) => style.id === id);

// Marks that the words of the library do not need and a text of one's own may: drawn like the letters, 10 high.
const MORE_MARKS = {
  ',': 'M0.9,0.9 L0,-1.5',
  ':': 'D0,0.6 D0,5.4',
  ';': 'D0.9,5.4 M0.9,0.9 L0,-1.5',
  '/': 'M0,0 L4.2,10',
  '=': 'M0,3.3 L5.4,3.3 M0,6.7 L5.4,6.7',
  '_': 'M0,0 L5.6,0',
  '#': 'M1.4,0 L2.6,10 M4.6,0 L5.8,10 M0,3.3 L7.2,3.3 M0,6.7 L7.2,6.7',
  '*': 'M0,5.2 L5.6,5.2 M1.4,2.8 L4.2,7.6 M1.4,7.6 L4.2,2.8',
  '(': 'M2.4,-0.6 Q-1.4,5 2.4,10.6',
  ')': 'M0,-0.6 Q3.8,5 0,10.6',
  '<': 'M4.6,1.4 L0,5 L4.6,8.6',
  '>': 'M0,1.4 L4.6,5 L0,8.6',
  '"': 'M0,10 L0,7.4 M2.2,10 L2.2,7.4',
  '%': 'M0,0 L6.4,10 O1.5,8.2 1.5 O4.9,1.8 1.5',
  '\u2665': 'M4,0.8 C-2.6,5 -0.2,10.4 4,6.9 C8.2,10.4 10.6,5 4,0.8', // a heart
  '\u2605': 'M4.6,10 L5.9,6.2 L9.2,6.2 L6.5,3.9 L7.5,0 L4.6,2.4 L1.7,0 L2.7,3.9 L0,6.2 L3.3,6.2 Z', // a star
};

/** The strokes of a letter or a sign, or nothing when it cannot be written. */
function glyphOf(ch) {
  return vocabFile().glyphOf(ch) || MORE_MARKS[ch] || null;
}

/** Can this letter or sign be written? (A space can.) */
export const canWrite = (ch) => ch === ' ' || !!glyphOf(ch);

/**
 * A text as it is written: in capital letters, without what cannot be written,
 * with one space between two words and none at the ends, and not longer than
 * MAX_TEXT. '' when nothing of it is left.
 */
export function cleanText(raw) {
  const text = typeof raw === 'string' ? raw.normalize('NFC').toUpperCase() : '';
  return [...text.replace(/\s+/g, ' ')].filter(canWrite).slice(0, MAX_TEXT).join('').trim();
}

/** The letters and signs of a text that cannot be written, each once, as they were typed. */
export function unwritable(raw) {
  const text = typeof raw === 'string' ? raw.normalize('NFC') : '';
  return [...new Set([...text].filter((ch) => !/\s/.test(ch) && !canWrite(ch.toUpperCase())))];
}

const lettersOf = (text) => [...text].filter((ch) => ch !== ' ').length;

/**
 * Outline letters take many particles: a shape (600 at most) has enough for
 * this many letters, with as many for each as the longest outline words of the
 * library have. A longer text is written in a line instead.
 */
export const MAX_OUTLINED = 14;
/** The way a text of that length is written when `style` is asked for. */
export const styleFor = (text, style) => (style === 'outline' && lettersOf(text) > MAX_OUTLINED ? 'line' : isTextStyle(style) ? style : 'line');

/** The usual number of particles for a text written that way: about as many for a letter as the words of the library have. */
export function textCount(text, style) {
  const letters = Math.max(1, lettersOf(text));
  if (style === 'outline') return Math.min(600, 40 + 46 * letters);
  const plain = Math.max(60, Math.min(600, 21 * letters));
  return style === 'line' || style === 'down' ? plain : Math.min(600, Math.round(plain * 1.15));
}

const WIDE_GAP = 3.6; // between two outline letters: their lines are thick

// The line around a thick letter takes a moment to work out: every letter is done once and kept.
const outlines = new Map();
function outlineOf(ch) {
  if (!outlines.has(ch)) {
    const drawing = parsePath(glyphOf(ch));
    // (the line goes around strokes: a dot, as "!" and "." have one, is a stroke without length here, and gets a ring)
    const strokes = { polys: [...drawing.polys, ...drawing.dots.map((dot) => [dot, dot])], dots: [] };
    const xs = strokes.polys.flat().map((p) => p[0]);
    outlines.set(ch, { x0: Math.min(...xs), x1: Math.max(...xs), drawing: wordsFile().outline(strokes) });
  }
  return outlines.get(ch);
}

/** The text in outline letters, next to one another with room for their thick lines (as "Words in outline letters" has them). */
function outlined(text) {
  let x = 0;
  const parts = [];
  for (const ch of text) {
    if (ch === ' ') {
      x += 5.4;
      continue;
    }
    const { x0, x1, drawing } = outlineOf(ch);
    parts.push(placeDrawing(drawing, { x: x - x0 }));
    x += x1 - x0 + WIDE_GAP;
  }
  return joinDrawings(...parts);
}

// A capital letter is 10 high in its drawing and one block high in the scene, however long the text is: a longer
// text is a wider thing, not smaller letters. (The net is made with the letters as big as those of a word of seven
// letters in the library, which is what the widths that count as "the same point" there are made for.)
const NET_UNIT = 0.036;
const BLOCK = 1 / (10 * NET_UNIT);
const AROUND = 0.94; // of a ring: the rest is the gap between the end of the text and its beginning

function boundsOf(drawing) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of [...drawing.polys.flat(), ...drawing.dots]) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return [x0, x1, y0, y1];
}

/** The net of a text (the corners of its letters and the strokes between them), its middle in the middle. */
function netOf(text, style) {
  const { wordDrawing } = wordsFile();
  const { arched, hollow, wavy, downwards, inPieces } = bentFile();
  const write = (words) => wordDrawing(words, glyphOf);
  const letters = lettersOf(text);
  const drawing = style === 'outline' ? outlined(text)
    : style === 'arch' ? arched(text, Math.min(170, 26 + 10 * letters), write)
      : style === 'valley' ? hollow(text, Math.min(110, 16 + 7 * letters), write)
        : style === 'wave' ? wavy(text, write)
          : style === 'circle' ? arched(text, 318, write)
            : style === 'down' ? downwards(text, write)
              : style === 'ring' ? inPieces(write(text))
                : write(text);
  const [x0, x1, y0, y1] = boundsOf(drawing);
  const placed = placeDrawing(drawing, { x: (-(x0 + x1) / 2) * NET_UNIT, y: (-(y0 + y1) / 2) * NET_UNIT, size: NET_UNIT });
  if (style !== 'ring') return drawingNet(placed, (x, y) => [x * BLOCK, y * BLOCK, 0]);
  // Around a ring, as "Words around a ring" in the 3D tab: the flat text is rolled up. The ring is as big as the
  // text is long (at least so big that three letters do not meet behind it).
  const radius = Math.max(0.5, ((x1 - x0) / 10) / (2 * Math.PI * AROUND));
  return drawingNet(placed, (x, y) => {
    const angle = (x * BLOCK) / radius;
    return [radius * Math.sin(angle), y * BLOCK, radius * Math.cos(angle)];
  });
}

// The same text is asked for again and again (every frame while playing): the last nets are kept.
const nets = new Map();
const NETS_KEPT = 12;

/**
 * The particles of a text: `count` of them (never fewer than its letters have
 * corners), spread along the strokes. { text, style } is as cleanText and
 * TEXT_STYLES have it; a text with nothing to write is one particle.
 */
export function textPoints(words, count) {
  const text = cleanText(words && words.text);
  const style = styleFor(text, words && words.style);
  if (!lettersOf(text)) return [[0, 0, 0]];
  const key = `${style}\n${text}`;
  let net = nets.get(key);
  if (!net) {
    net = netOf(text, style);
    nets.set(key, net);
    if (nets.size > NETS_KEPT) nets.delete(nets.keys().next().value);
  }
  const n = Math.max(1, Math.round(Number(count) || textCount(text, style)));
  return spreadPoints(net, n);
}

/** The fewest particles a text can be made of: one for every corner of its letters. */
export function textMin(words) {
  return textPoints(words, 1).length;
}
