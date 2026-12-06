// Colours across a shape: "Colours" in Settings > Look.
//
// An object has one colour, or two that the game mixes at random for every
// particle. With a shade (`obj.shade`) its two colours go across the shape
// instead (from bottom to top, from left to right, from the middle outwards,
// around the middle), or the colours of the rainbow do.
//
// The game cannot be told a colour for every particle of an object more
// cheaply than by making it several objects. So that is what a shaded object
// is, for the 3D view and for the exported code alike: `shaded(objects)` puts
// its "bands" in its place, each a part of its points in one colour. A band
// is an object of loose points with everything else the object has (its place,
// its keys, its group), so it flies and plays exactly like it.
//
// An object whose keys change its shape (a morph) cannot be cut up like this:
// its particles change places. It keeps the look it has without a shade.
//
// Pure module (no DOM).

import { formPoints, formReach, CLOUD } from './forms.js';

/** The ways the colours can go across a shape. `rainbow`: the colours of the rainbow instead of the object's two. */
export const SHADES = [
  { id: 'up', name: 'Bottom to top', rainbow: false, about: 'The first colour is at the bottom, the second at the top.' },
  { id: 'side', name: 'Left to right', rainbow: false, about: 'The first colour is on the left, the second on the right.' },
  { id: 'out', name: 'Middle outwards', rainbow: false, about: 'The first colour is in the middle, the second at the outside.' },
  { id: 'round', name: 'Around the middle', rainbow: false, about: 'The first colour is at the top, the second at the bottom, down both sides.' },
  { id: 'rainbow-side', name: 'Rainbow: left to right', rainbow: true, about: 'Red on the left, violet on the right.' },
  { id: 'rainbow-up', name: 'Rainbow: bottom to top', rainbow: true, about: 'Red at the bottom, violet at the top.' },
  { id: 'rainbow-out', name: 'Rainbow: middle outwards', rainbow: true, about: 'Red in the middle, violet at the outside.' },
  { id: 'rainbow-round', name: 'Rainbow: around the middle', rainbow: true, about: 'All the colours, once around.' },
];
const SHADE_BY_ID = Object.fromEntries(SHADES.map((s) => [s.id, s]));
export const isShade = (id) => typeof id === 'string' && Object.hasOwn(SHADE_BY_ID, id);
export const shadeById = (id) => (isShade(id) ? SHADE_BY_ID[id] : null);

/** In how many colours a shape is cut: every one of them is an object of its own in the code. */
export const BANDS = 8;
export const RAINBOW_BANDS = 12;

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const rgbToHex = (rgb) => `#${rgb.map((v) => Math.min(255, Math.max(0, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;

/** A colour of the rainbow: `hue` in degrees (0 red, 120 green, 240 blue), bright. */
export function hueColor(hue) {
  const h = (((hue % 360) + 360) % 360) / 60;
  const x = 1 - Math.abs((h % 2) - 1);
  const [r, g, b] = h < 1 ? [1, x, 0] : h < 2 ? [x, 1, 0] : h < 3 ? [0, 1, x] : h < 4 ? [0, x, 1] : h < 5 ? [x, 0, 1] : [1, 0, x];
  // (a little white in it: the pure colours are dark on a screen next to yellow)
  return rgbToHex([r, g, b].map((v) => 40 + v * 215));
}

/**
 * A second colour that shows next to a first one: a sixth of the colour circle
 * on (yellow gets red, blue gets turquoise). Grey has no place on the circle:
 * it gets blue.
 */
export function partnerColor(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 0.08) return '#4a9dff';
  const d = max - min;
  const hue = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  const turned = (((hue - 60) % 360) + 360) % 360 / 60;
  const x = 1 - Math.abs((turned % 2) - 1);
  const [r2, g2, b2] = turned < 1 ? [1, x, 0] : turned < 2 ? [x, 1, 0] : turned < 3 ? [0, 1, x] : turned < 4 ? [0, x, 1] : turned < 5 ? [x, 0, 1] : [1, 0, x];
  // as bright and as strong as the first one
  return rgbToHex([r2, g2, b2].map((v) => (min + v * d) * 255));
}

/** The shade that is at work on an object: none on a single particle, on a group, or when a key changes its shape. */
export function shadeOf(obj) {
  if (!obj || !isShade(obj.shade) || obj.shape === 'point' || obj.shape === 'group') return null;
  if ((obj.keys || []).some((key) => key.form)) return null;
  return SHADE_BY_ID[obj.shade];
}

/**
 * How far along the shade every point is, from 0 to 1.
 *   way: 'up' | 'side' | 'out' | 'round'
 * Measured on the shape itself, before the object is placed, turned and
 * resized: the colours turn with it.
 */
export function alongOf(points, way) {
  if (!points.length) return [];
  const lo = [0, 1, 2].map((k) => Math.min(...points.map((p) => p[k])));
  const hi = [0, 1, 2].map((k) => Math.max(...points.map((p) => p[k])));
  const size = hi.map((v, k) => v - lo[k]);
  const mid = hi.map((v, k) => (v + lo[k]) / 2);
  const tiny = 1e-9 * Math.max(1, ...size);
  if (way === 'up' || way === 'side') {
    const k = way === 'up' ? 1 : 0;
    return points.map((p) => (size[k] > tiny ? (p[k] - lo[k]) / size[k] : 0));
  }
  if (way === 'out') {
    // from the points nearest the middle to the ones furthest from it: an outline has nothing in its middle
    const far = points.map((p) => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]));
    const least = Math.min(...far);
    const most = Math.max(...far);
    return far.map((d) => (most - least > 1e-6 * Math.max(1, most) ? (d - least) / (most - least) : 0));
  }
  // around: about the line the shape is flat along (a flat shape lies in X and Y); a shape with depth turns about the upright
  const flat = size[2] <= tiny ? 2 : size[1] <= tiny ? 1 : size[0] <= tiny ? 0 : 1;
  const [a, b] = flat === 2 ? [0, 1] : flat === 1 ? [0, 2] : [2, 1];
  return points.map((p) => {
    // from the top (or the front), clockwise as it is seen
    const turn = Math.atan2(p[a] - mid[a], p[b] - mid[b]) / (2 * Math.PI);
    return turn < 0 ? turn + 1 : turn;
  });
}

/**
 * The bands of a shaded object: [{ color, indices }], the colour of each and
 * which of its points have it (the numbers of the points, in their order).
 * Bands without a point are left out. null when no shade is at work.
 */
export function bandsOf(obj) {
  const shade = shadeOf(obj);
  if (!shade) return null;
  const points = formPoints(obj);
  const way = shade.id.replace('rainbow-', '');
  const along = alongOf(points, way);
  const round = way === 'round';
  const count = shade.rainbow ? RAINBOW_BANDS : BANDS;
  const c1 = hexToRgb(obj.color);
  const c2 = obj.color2 ? hexToRgb(obj.color2) : c1;
  const colorOf = (n) => {
    // around the middle the rainbow closes (its last colour is next to its first); from side to side it ends in violet
    if (shade.rainbow) return hueColor(round ? (360 * n) / count : (280 * n) / (count - 1));
    const t = n / (count - 1);
    return rgbToHex(c1.map((v, k) => v + (c2[k] - v) * t));
  };
  const bands = Array.from({ length: count }, (_, n) => ({ color: colorOf(n), indices: [] }));
  along.forEach((t, i) => {
    // two colours around the middle: there and back again, so that the end meets the beginning in the same colour
    const u = round && !shade.rainbow ? 1 - Math.abs(2 * t - 1) : t;
    const n = round && shade.rainbow ? Math.floor(u * count + 0.5) % count : Math.min(count - 1, Math.floor(u * count));
    bands[n].indices.push(i);
  });
  return bands.filter((band) => band.indices.length);
}

const origins = new WeakMap(); // a band -> { id (of the object it is a part of), indices (of its points) }
const made = new WeakMap(); // an object -> { stamp, list (its bands, as objects) }

/** The object a band is a part of, and which of its points the band has: { id, indices }. Nothing for anything else. */
export const originOf = (band) => origins.get(band);

/** The bands of a shaded object as objects of loose points, each with one colour. The same ones as long as the object is the same. */
function bandObjects(obj) {
  const stamp = JSON.stringify(obj);
  const known = made.get(obj);
  if (known && known.stamp === stamp) return known.list;
  const points = formPoints(obj);
  // every band is flown and turned in the very steps the whole object would be: it says what the whole is like
  const whole = {
    box: [[0, 1, 2].map((k) => Math.min(...points.map((p) => p[k]))), [0, 1, 2].map((k) => Math.max(...points.map((p) => p[k])))],
    reach: formReach(obj),
  };
  const { deform, path, words, shade, ...rest } = obj;
  const list = bandsOf(obj).map((band, n) => {
    const part = {
      ...rest, id: `${obj.id}~${n}`, shape: CLOUD, params: {}, count: band.indices.length,
      points: band.indices.map((i) => points[i]), color: band.color, color2: null, whole,
    };
    origins.set(part, { id: obj.id, indices: band.indices });
    return part;
  });
  made.set(obj, { stamp, list });
  return list;
}

/**
 * A scene with every shaded object as its bands: what is shown and what is
 * exported. A scene without shades comes back as it is (the very same list).
 */
export function shaded(objects) {
  if (!objects.some((obj) => shadeOf(obj))) return objects;
  return objects.flatMap((obj) => (shadeOf(obj) ? bandObjects(obj) : [obj]));
}
