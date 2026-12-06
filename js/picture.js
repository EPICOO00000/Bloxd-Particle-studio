// A picture becomes particles: "+ A picture" in Add.
//
// A small picture (pixel art, a logo, an emoji) is made smaller still, its
// colours are brought down to a few, and every dot of it that is left becomes
// one particle in its colour. The game cannot be told a colour for every
// particle of an object, so the picture is a group with one object of loose
// points for each colour: objects like any other, in a file, in a link and in
// the code.
//
// Pure module (no DOM): the page hands over the dots of the picture as
// { width, height, data } with four numbers a dot (red, green, blue and how
// solid it is, 0 to 255), the way a canvas gives them.

import { createObject, createGroup, rgbToHex } from './scene.js';
import { cloudOf, CLOUD } from './forms.js';
import { MAX_POINTS } from './deform.js';

/** How many dots across (the longer side) a picture can be made of. */
export const PICTURE_SIZES = [8, 12, 16, 24, 32, 48];
/** How many colours it can keep. */
export const PICTURE_COLOURS = [2, 3, 4, 6, 8, 12, 16];
/** A dot that is less solid than this is left out. */
const SOLID = 128;
/** The smallest a dot is made in the game, in blocks: a picture with many dots is made bigger, not finer. */
export const SMALLEST_DOT = 0.1;
/** From this many particles on the page says that it is a lot (as it does for a whole scene). */
export const MANY_DOTS = 600;

const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

/**
 * A picture that was blown up (pixel art saved large) is made of squares of
 * one colour. The side of those squares, in dots: 1 for any other picture.
 */
export function blockSize({ width, height, data }) {
  let g = gcd(width, height);
  const same = (a, b) => data[a] === data[b] && data[a + 1] === data[b + 1] && data[a + 2] === data[b + 2] && data[a + 3] === data[b + 3];
  // along the rows, then along the columns: every stretch of one colour has to be a whole number of squares long
  for (const [outer, inner, step, line] of [[height, width, 4, width * 4], [width, height, width * 4, 4]]) {
    for (let o = 0; o < outer && g > 1; o++) {
      let run = 1;
      for (let i = 1; i <= inner; i++) {
        const at = o * line + i * step;
        if (i < inner && same(at, at - step)) run++;
        else {
          g = gcd(g, run);
          if (g === 1) break;
          run = 1;
        }
      }
    }
  }
  return g;
}

/**
 * The picture with at most `across` dots along its longer side. Every new dot
 * is the average of the dots it covers (see-through ones count for less). A
 * picture that is small enough comes back as it is.
 */
export function shrinkPicture(picture, across) {
  const { width, height, data } = picture;
  const longer = Math.max(width, height);
  if (longer <= across) return { width, height, data: Uint8ClampedArray.from(data) };
  const w = Math.max(1, Math.round((width * across) / longer));
  const h = Math.max(1, Math.round((height * across) / longer));
  const sums = new Float64Array(w * h * 5); // red, green, blue (each times how solid), how solid, how much of it
  // how much of every old column (row) lies in which new one
  const spans = (from, to) => {
    const out = [];
    for (let i = 0; i < from; i++) {
      const [a, b] = [(i * to) / from, ((i + 1) * to) / from];
      const list = [];
      for (let t = Math.floor(a); t < b && t < to; t++) {
        const part = Math.min(b, t + 1) - Math.max(a, t);
        if (part > 1e-9) list.push([t, part]);
      }
      out.push(list);
    }
    return out;
  };
  const [cols, rows] = [spans(width, w), spans(height, h)];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const solid = data[at + 3];
      for (const [ty, py] of rows[y]) {
        for (const [tx, px] of cols[x]) {
          const to = (ty * w + tx) * 5;
          const part = px * py;
          sums[to] += data[at] * solid * part;
          sums[to + 1] += data[at + 1] * solid * part;
          sums[to + 2] += data[at + 2] * solid * part;
          sums[to + 3] += solid * part;
          sums[to + 4] += part;
        }
      }
    }
  }
  const out = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const solid = sums[i * 5 + 3];
    for (let k = 0; k < 3; k++) out[i * 4 + k] = solid > 0 ? Math.round(sums[i * 5 + k] / solid) : 0;
    out[i * 4 + 3] = sums[i * 5 + 4] > 0 ? Math.round(solid / sums[i * 5 + 4]) : 0;
  }
  return { width: w, height: h, data: out };
}

/** How far apart two colours are for the eye, roughly (red, green and blue do not count the same). */
const apart = (a, b) => {
  const [r, g, bl] = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  return 2 * r * r + 4 * g * g + 3 * bl * bl;
};

/** Two colours this near to each other are taken as the same background (a saved picture is never quite even). */
const NEAR = apart([0, 0, 0], [24, 24, 24]);

/**
 * The colour a picture has behind what it shows: the one in its corners, when
 * at least three of the four agree and are solid. null when it has none (the
 * corners are see-through already, or all different).
 */
export function backgroundOf({ width, height, data }) {
  const corner = (x, y) => {
    const at = (y * width + x) * 4;
    return data[at + 3] >= SOLID ? [data[at], data[at + 1], data[at + 2]] : null;
  };
  const corners = [corner(0, 0), corner(width - 1, 0), corner(0, height - 1), corner(width - 1, height - 1)];
  for (const c of corners) {
    if (c && corners.filter((d) => d && apart(c, d) <= NEAR).length >= 3) return c;
  }
  return null;
}

/**
 * Whether a picture has something behind what it shows that is better left
 * out: a background colour (see backgroundOf) that most of its edge has.
 */
export function hasBackground(picture) {
  const back = backgroundOf(picture);
  if (!back) return false;
  const { width, height, data } = picture;
  let [edge, same] = [0, 0];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x > 0 && y > 0 && x < width - 1 && y < height - 1) continue;
      const at = (y * width + x) * 4;
      edge++;
      if (data[at + 3] >= SOLID && apart([data[at], data[at + 1], data[at + 2]], back) <= NEAR) same++;
    }
  }
  return same >= edge * 0.6;
}

/**
 * Which dots of a picture are shown: 1 for each that is, 0 for the rest.
 * See-through dots are left out. With `background` so is what is behind the
 * picture: the dots in the colour of its corners that can be reached from the
 * edge (the white of an eye inside a face stays).
 */
export function shownDots(picture, background = false) {
  const { width, height, data } = picture;
  const shown = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) shown[i] = data[i * 4 + 3] >= SOLID ? 1 : 0;
  const back = background ? backgroundOf(picture) : null;
  if (!back) return shown;
  const isBack = (i) => shown[i] === 1 && apart([data[i * 4], data[i * 4 + 1], data[i * 4 + 2]], back) <= NEAR;
  const todo = [];
  const visit = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (!isBack(i)) return;
    shown[i] = 0;
    todo.push(i);
  };
  for (let x = 0; x < width; x++) { visit(x, 0); visit(x, height - 1); }
  for (let y = 0; y < height; y++) { visit(0, y); visit(width - 1, y); }
  // (see-through dots at the edge let the background in as well)
  for (let i = 0; i < width * height; i++) {
    if (data[i * 4 + 3] >= SOLID) continue;
    const [x, y] = [i % width, Math.floor(i / width)];
    visit(x - 1, y); visit(x + 1, y); visit(x, y - 1); visit(x, y + 1);
  }
  while (todo.length) {
    const i = todo.pop();
    const [x, y] = [i % width, Math.floor(i / width)];
    visit(x - 1, y); visit(x + 1, y); visit(x, y - 1); visit(x, y + 1);
  }
  return shown;
}

/**
 * At most `most` colours for a list of colours ([[r, g, b, how many], ...],
 * every colour once): the list is cut in two where its colours are furthest
 * apart, again and again (median cut), and every part gives the average of its
 * colours. A list that has no more colours than asked for keeps them as they are.
 */
function paletteOf(colours, most) {
  if (colours.length <= most) return colours.map((c) => c.slice(0, 3));
  const boxOf = (list) => {
    const lo = [255, 255, 255];
    const hi = [0, 0, 0];
    let weight = 0;
    for (const c of list) {
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], c[k]); hi[k] = Math.max(hi[k], c[k]); }
      weight += c[3];
    }
    // (green counts most for the eye, then red, then blue: as in `apart`)
    const spread = [2, 4, 3].map((f, k) => f * (hi[k] - lo[k]) ** 2);
    const axis = spread.indexOf(Math.max(...spread));
    return { list, weight, axis, spread: spread[axis] };
  };
  const boxes = [boxOf(colours)];
  while (boxes.length < most) {
    // the part whose colours are furthest apart and that can still be cut (how many dots it has counts too)
    let best = -1;
    boxes.forEach((box, i) => {
      if (box.list.length < 2) return;
      const worth = box.spread * Math.sqrt(box.weight);
      if (best < 0 || worth > boxes[best].spread * Math.sqrt(boxes[best].weight)) best = i;
    });
    if (best < 0) break;
    const box = boxes[best];
    const list = box.list.slice().sort((a, b) => a[box.axis] - b[box.axis] || a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    // cut where half of the dots are on either side, but never an empty part
    let half = 0;
    let cut = 1;
    for (let i = 0; i < list.length - 1; i++) {
      half += list[i][3];
      cut = i + 1;
      if (half >= box.weight / 2) break;
    }
    boxes.splice(best, 1, boxOf(list.slice(0, cut)), boxOf(list.slice(cut)));
  }
  return boxes.map((box) => [0, 1, 2].map((k) => Math.round(box.list.reduce((sum, c) => sum + c[k] * c[3], 0) / box.weight)));
}

/**
 * A picture as dots in a few colours.
 *   options.colours    : how many colours at most (default 8)
 *   options.background : leave out what is behind the picture (see shownDots)
 * Returns { width, height, palette: ['#rrggbb', ...], cells, count }:
 *   cells : for every dot, row by row from the top, the number of its colour in the palette, or -1 when it is left out
 *   count : how many dots are shown
 * The palette has the colour with the most dots first, and no colour without a dot.
 */
export function reducePicture(picture, options = {}) {
  const { width, height, data } = picture;
  const most = Math.max(1, Math.min(64, Math.round(options.colours) || 8));
  const shown = shownDots(picture, !!options.background);
  const counts = new Map();
  for (let i = 0; i < width * height; i++) {
    if (!shown[i]) continue;
    const key = (data[i * 4] << 16) | (data[i * 4 + 1] << 8) | data[i * 4 + 2];
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const colours = [...counts].map(([key, n]) => [key >> 16, (key >> 8) & 255, key & 255, n]);
  let palette = paletteOf(colours, most);
  const keyOf = (c) => (c[0] << 16) | (c[1] << 8) | c[2];
  // every colour of the picture goes to the nearest one that is kept
  const assign = () => new Map(colours.map((c) => {
    let best = 0;
    for (let k = 1; k < palette.length; k++) if (apart(c, palette[k]) < apart(c, palette[best])) best = k;
    return [keyOf(c), best];
  }));
  let of = assign();
  // (with more colours than are kept: twice more, each time with the kept ones put where the average of their dots is)
  for (let round = 0; round < 2 && colours.length > most; round++) {
    const sums = palette.map(() => [0, 0, 0, 0]);
    for (const c of colours) {
      const s = sums[of.get(keyOf(c))];
      for (let k = 0; k < 3; k++) s[k] += c[k] * c[3];
      s[3] += c[3];
    }
    palette = palette.map((p, k) => (sums[k][3] ? sums[k].slice(0, 3).map((v) => Math.round(v / sums[k][3])) : p));
    of = assign();
  }
  // the colour with the most dots first; colours that came out the same are one, and none is without a dot
  const dots = new Map();
  for (const c of colours) {
    const hex = rgbToHex(palette[of.get((c[0] << 16) | (c[1] << 8) | c[2])]);
    dots.set(hex, (dots.get(hex) || 0) + c[3]);
  }
  const order = [...dots].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([hex]) => hex);
  const cells = new Int16Array(width * height).fill(-1);
  let count = 0;
  for (let i = 0; i < width * height; i++) {
    if (!shown[i]) continue;
    const key = (data[i * 4] << 16) | (data[i * 4 + 1] << 8) | data[i * 4 + 2];
    cells[i] = order.indexOf(rgbToHex(palette[of.get(key)]));
    count++;
  }
  return { width, height, palette: order, cells, count };
}

const COLOUR_NAMES = [
  ['White', '#ffffff'], ['Light grey', '#c8c8c8'], ['Grey', '#808080'], ['Dark grey', '#404040'], ['Black', '#000000'],
  ['Red', '#e02020'], ['Dark red', '#801010'], ['Orange', '#ff8a20'], ['Brown', '#804a20'], ['Dark brown', '#40240c'],
  ['Yellow', '#ffd820'], ['Light yellow', '#fff080'], ['Gold', '#d0a020'], ['Olive', '#808020'],
  ['Lime', '#b0f020'], ['Light green', '#90e070'], ['Green', '#20b030'], ['Dark green', '#106020'], ['Turquoise', '#20c0b0'],
  ['Sky blue', '#70c0ff'], ['Blue', '#2060e0'], ['Dark blue', '#102070'], ['Grey blue', '#406888'],
  ['Violet', '#7040e0'], ['Purple', '#8a20a8'], ['Dark purple', '#401060'], ['Magenta', '#e020c0'],
  ['Pink', '#ff70b0'], ['Light pink', '#ffc0d0'], ['Rose', '#c06080'], ['Skin', '#f0c090'], ['Beige', '#d8c0a0'], ['Cream', '#fff0c8'],
];
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** What a colour is called: the nearest of a few names everybody knows. */
export function colourName(hex) {
  const c = rgbOf(hex);
  let best = COLOUR_NAMES[0];
  for (const entry of COLOUR_NAMES) if (apart(c, rgbOf(entry[1])) < apart(c, rgbOf(best[1]))) best = entry;
  return best[0];
}

/**
 * How big a picture of dots stands in the game: { dot, wide, high, scale }.
 *   dot   : the side of one dot in blocks: the size of its particle
 *   scale : how much the group is blown up (a picture of the size of a shape of the library, 2 blocks, has 1)
 */
export function pictureSize({ width, height }) {
  const pitch = 2 / Math.max(width, height);
  const scale = Math.max(1, SMALLEST_DOT / pitch);
  const dot = pitch * scale;
  const tidy = (v) => Number(v.toFixed(3));
  return { dot: tidy(dot), wide: tidy(width * dot), high: tidy(height * dot), scale: tidy(scale) };
}

/**
 * The objects of a picture of dots (what reducePicture gave): a group, and in
 * it an object of loose points for every colour (more than one for a colour
 * with more dots than an object can have). The picture stands upright, facing
 * the front, around the pivot of the group.
 *   options.name : what the group is called (default 'Picture')
 *   options.pos  : where the group goes (default: the place of a new shape)
 * Returns { objects, group (its id), particles }.
 */
export function pictureObjects(reduced, options = {}) {
  const { width, height, palette, cells } = reduced;
  const { dot, scale, high } = pictureSize(reduced);
  const pitch = 2 / Math.max(width, height);
  const name = String(options.name || 'Picture').slice(0, 40) || 'Picture';
  // (high enough that the whole of it is above the ground)
  const pos = options.pos || [0.5, Math.max(2.5, Math.ceil((high / 2 + 0.75) * 2) / 2), 0.5];
  const group = createGroup({ name, pos, scale: [scale, scale, scale], open: false });
  const objects = [group];
  let particles = 0;
  palette.forEach((hex, n) => {
    const points = [];
    for (let i = 0; i < width * height; i++) {
      if (cells[i] !== n) continue;
      const [x, y] = [i % width, Math.floor(i / width)];
      points.push([(x + 0.5 - width / 2) * pitch, (height / 2 - y - 0.5) * pitch, 0]);
    }
    particles += points.length;
    // (two colours with the same name: the second is "Grey 2")
    const taken = (called) => objects.some((o) => o.name === called);
    for (let from = 0; from < points.length; from += MAX_POINTS) {
      let called = colourName(hex);
      for (let number = 2; taken(called); number++) called = `${colourName(hex)} ${number}`;
      objects.push(createObject(CLOUD, {
        ...cloudOf(points.slice(from, from + MAX_POINTS)),
        name: called,
        parent: group.id, pos: [0, 0, 0], texture: 'square_particle', color: hex,
        // (a hair bigger than the dots are apart: no gaps between them)
        size: Math.ceil(dot * 100) / 100,
      }));
    }
  });
  return { objects, group: group.id, particles };
}

/** A name for the group from the name of a file: without its ending, tidy, not too long. */
export function pictureName(file) {
  const bare = String(file || '').replace(/^.*[\\/]/, '').replace(/\.[A-Za-z0-9]{1,5}$/, '').replace(/[_-]+/g, ' ').replace(/[^\p{L}\p{N} .,!?'()+&]/gu, '')
    .replace(/\s+/g, ' ').trim();
  return /[\p{L}\p{N}]/u.test(bare) ? bare.slice(0, 30).trim() : 'Picture';
}
