// Ready-made effects: small finished things to drop into the scene that is open, and to change.
//
// Each one is a group that stands on the code block. What is in it is made the way a user makes
// things in the studio: shapes with Motion (Move, Scatter, Grow, Gravity), a start time, Repeat,
// own text, colours across a shape. Nothing here is special to the page: an effect that was
// dropped in is a group like any other, and every number of it can be changed in Settings.
//
// Almost everything flies by itself (Motion) instead of travelling between keys: that is one
// particle for each point however far it goes, so an effect stays small in the game.
//
// Pure (no DOM). js/app.js lists them under Examples.

import { createObject, createGroup, sanitizeScene } from './scene.js';
import { defaultParams } from './shapes.js';
import { TEXT } from './forms.js';
import { LIFE_PER_SECOND } from './motion.js';

const round = (v, digits = 3) => Number(Number(v).toFixed(digits)) + 0;
/** A lifetime that lasts so many seconds. */
const secs = (seconds) => round(seconds * LIFE_PER_SECOND, 4);
/** Move: it flies so many blocks while it lasts so many seconds. */
const speed = (blocks, seconds) => round(blocks / secs(seconds));
/** Gravity: it falls so many blocks (more than what Move does) while it lasts so many seconds. */
const pull = (blocks, seconds) => round((-2 * blocks) / secs(seconds) ** 2);
/** Grow: at the end it is so many times as wide as at the start. */
const grow = (times, seconds) => round((times - 1) / secs(seconds));
const all = (v) => [v, v, v];
/** Lying on the ground (a flat shape stands upright as it comes). */
const FLAT = [90, 0, 0];
/** A line from bottom to top. */
const UPRIGHT = [0, 0, 90];
/** Where an effect stands: in the middle of the top of the code block. Heights in an effect count from there. */
export const READY_PLACE = [0.5, 1, 0.5];

/** What an effect is built with: `add` an object, or open a `group` and add to that. */
function kit(name) {
  const root = createGroup({ name, pos: READY_PLACE.slice(), open: false }); // (closed in the Scene list: one line for one effect)
  const list = [root];
  const inside = (parent) => ({
    add: (shape, title, settings = {}) => {
      const obj = createObject(shape, { ...settings, name: title, parent: parent.id, params: { ...defaultParams(shape), ...(settings.params || {}) } });
      list.push(obj);
      return obj;
    },
    group: (title, settings = {}) => {
      const group = createGroup({ ...settings, name: title, parent: parent.id });
      list.push(group);
      return inside(group);
    },
  });
  return { ...inside(root), list };
}

// The looks the effects are made of (a texture of the game with a colour or two):
const glow = (color, color2 = null) => ({ color, color2, texture: 'glint', blend: 2 }); // a sparkle that shines
const matt = (color, color2 = null) => ({ color, color2, texture: 'square_particle' }); // a plain square
const streak = (color, color2 = null) => ({ color, color2, texture: 'drift', blend: 2 }); // a thin upright bar: a drop, a ray

/** A flash: a few big sparkles on one spot that are gone in a fifth of a second. `wide`: about so many blocks. */
function flash(k, pos, wide, start = 0, color = '#fff6d6') {
  return k.add('sphere', 'Flash', { count: 6, pos, scale: all(round(wide * 0.1)), ...glow(color), size: round(wide * 0.45), size2: round(wide * 0.7), start, life: secs(0.2), fade: true, expand: grow(2, 0.2) });
}

function rocket(k, n, [x, z], top, start, colours) {
  const g = k.group(`Rocket ${n}`, { pos: [x, 0, z], start, open: false });
  g.add('line', 'Trail', { count: 4, pos: [0, 0.3, 0], rot: UPRIGHT, scale: all(0.25), ...glow('#fff3c4', '#ffb45a'), size: 0.22, life: secs(0.9), fade: true, move: [0, speed(top - 0.3, 0.9), 0] });
  g.add('sphere', 'Burst', { count: 44, pos: [0, top, 0], scale: all(0.25), ...glow(...colours), size: 0.3, start: 0.9, life: secs(1.3), fade: true, expand: grow(11, 1.3), gravity: pull(0.7, 1.3) });
  g.add('sphere', 'Glitter', { count: 14, pos: [0, top, 0], scale: all(0.2), ...glow('#ffffff'), size: 0.16, start: 0.9, life: secs(0.8), fade: true, expand: grow(6, 0.8), spread: 0.5 });
}

/**
 * The effects: { id, name, about (a few words for the list), color (of its dot in the list), build(kit) }.
 * Heights count from the top of the code block; one block is 1.
 */
const EFFECTS = [
  {
    id: 'explosion', name: 'Explosion', about: 'A flash, a ball of fire, sparks that fall and smoke.', color: '#ff8a1e',
    build: (k) => {
      flash(k, [0, 1, 0], 3.2);
      k.add('sphere', 'Fireball', { count: 40, pos: [0, 1, 0], scale: all(0.35), ...matt('#ffb02e', '#ff4a12'), blend: 2, size: 0.6, size2: 0.95, life: secs(0.6), fade: true, expand: grow(4, 0.6) });
      k.add('sphere', 'Sparks', { count: 36, pos: [0, 1, 0], scale: all(0.3), ...glow('#ffe27a', '#ff8a1e'), size: 0.2, life: secs(1.1), fade: true, expand: grow(10, 1.1), spread: 0.8, gravity: pull(1.4, 1.1) });
      k.add('circle', 'Shock ring', { count: 28, pos: [0, 0.15, 0], rot: FLAT, scale: all(0.5), ...glow('#ffffff', '#ffd9a0'), size: 0.25, life: secs(0.45), fade: true, expand: grow(5.5, 0.45) });
      k.add('sphere', 'Smoke', { count: 24, pos: [0, 1.1, 0], scale: all(0.6), ...matt('#4f5563', '#2b2f38'), size: 0.6, size2: 1, start: 0.15, life: secs(2), fade: true, fadeIn: true, expand: grow(2.3, 2), move: [0, speed(1, 2), 0] });
    },
  },
  {
    id: 'fireworks', name: 'Fireworks', about: 'Three rockets go up and burst, one after the other.', color: '#ff4d8d',
    build: (k) => {
      rocket(k, 1, [-1.6, 0.2], 4.6, 0, ['#ff5a5a', '#ffb02e']);
      rocket(k, 2, [1.5, -0.5], 5.6, 0.5, ['#47c8ff', '#7a5cff']);
      rocket(k, 3, [0, 0.6], 6.4, 1, ['#7dff5a', '#ffe14a']);
    },
  },
  {
    id: 'level-up', name: 'Level up', about: 'Rings rise around the player, and the words LEVEL UP! above.', color: '#ffe14a',
    build: (k) => {
      k.add('circle', 'Rings', { count: 20, pos: [0, 0.1, 0], rot: FLAT, scale: all(0.85), ...glow('#ffe14a', '#fff6b0'), size: 0.3, life: secs(1.2), fade: true, move: [0, speed(2.2, 1.2), 0], repeat: 3, every: 0.3 });
      k.add('disc', 'Stars', { count: 10, pos: [0, 0.2, 0], rot: FLAT, scale: all(0.7), ...glow('#ffffff', '#ffe14a'), size: 0.18, start: 0.2, life: secs(1), fade: true, move: [0, speed(3, 1), 0], spread: 0.4, repeat: 2, every: 0.4 });
      k.add(TEXT, 'Words', { words: { text: 'LEVEL UP!', style: 'arch' }, count: 110, pos: [0, 2.9, 0], scale: all(0.4), ...matt('#ffe14a', '#ffb02e'), size: 0.1, start: 0.5, life: secs(2), fade: true, fadeIn: true, move: [0, speed(0.5, 2), 0] });
      k.add('sphere', 'Burst', { count: 24, pos: [0, 2.2, 0], scale: all(0.3), ...glow('#fff6b0', '#ffb02e'), size: 0.22, start: 0.9, life: secs(0.7), fade: true, expand: grow(7, 0.7) });
    },
  },
  {
    id: 'healing', name: 'Healing circle', about: 'A green ring on the ground, plus signs and sparkles rise from it.', color: '#5dff8f',
    build: (k) => {
      k.add('circle', 'Ring', { count: 32, pos: [0, 0.08, 0], rot: FLAT, scale: all(1.5), ...glow('#5dff8f', '#c6ffd9'), size: 0.3, life: secs(3), fade: true, fadeIn: true });
      k.add('dashed-circle', 'Inner ring', { count: 24, pos: [0, 0.08, 0], rot: FLAT, scale: all(1), ...glow('#b4ffcc'), size: 0.2, life: secs(3), fade: true, fadeIn: true });
      const pluses = k.group('Plus signs', { open: false });
      [[-0.7, 0.3, 0.2], [0.6, 0.5, -0.4], [0.1, 0.2, 0.7], [-0.2, 0.6, -0.7]].forEach((pos, i) => {
        pluses.add('cross', `Plus ${i + 1}`, { count: 9, pos, scale: all(0.16), ...matt('#7dffa8', '#e2fff0'), size: 0.12, start: round(0.3 + i * 0.35), life: secs(1.3), fade: true, fadeIn: true, move: [0, speed(1.5, 1.3), 0], repeat: 2, every: 1.3 });
      });
      k.add('disc', 'Sparkles', { count: 12, pos: [0, 0.15, 0], rot: FLAT, scale: all(1.3), ...glow('#ffffff', '#7dffa8'), size: 0.14, start: 0.2, life: secs(1.4), fade: true, move: [0, speed(1.6, 1.4), 0], spread: 0.2, repeat: 2, every: 1.2 });
    },
  },
  {
    id: 'teleport', name: 'Teleport', about: 'Rings and streaks rush up around the player, then a flash.', color: '#47c8ff',
    build: (k) => {
      k.add('circle', 'Rings', { count: 18, pos: [0, 0.1, 0], rot: FLAT, scale: all(0.8), ...glow('#47c8ff', '#a855ff'), size: 0.3, life: secs(0.6), fade: true, move: [0, speed(2.2, 0.6), 0], repeat: 4, every: 0.2 });
      k.add('disc', 'Streaks', { count: 12, pos: [0, 0.1, 0], rot: FLAT, scale: all(0.65), ...streak('#e6d4ff', '#47c8ff'), size: 0.4, size2: 0.6, life: secs(0.5), fade: true, move: [0, speed(3, 0.5), 0], spread: 0.3, repeat: 4, every: 0.2 });
      flash(k, [0, 1.1, 0], 2.6, 0.95, '#eaf6ff');
      k.add('sphere', 'Burst', { count: 26, pos: [0, 1.1, 0], scale: all(0.3), ...glow('#a855ff', '#47c8ff'), size: 0.22, start: 0.95, life: secs(0.6), fade: true, expand: grow(6, 0.6) });
    },
  },
  {
    id: 'slash', name: 'Sword slash', about: 'A bright crescent that swells and is gone in a blink.', color: '#bfe9ff',
    build: (k) => {
      // the crescent stands upright and leans: turn the group "Blade" to aim it
      const blade = k.group('Blade', { pos: [0, 1.3, 0], rot: [-15, 0, -40] });
      // three arcs that meet at their tips: thick in the middle
      [['Edge', 1.5, 0, 150, 22, 0.34], ['Middle', 1.589, 0.264, 132, 16, 0.27], ['Inside', 1.759, 0.609, 111, 12, 0.2]].forEach(([title, wide, back, angle, count, size], i) => {
        blade.add('arc', title, { count, params: { angle }, pos: [0, -back, 0], scale: all(wide), ...glow('#ffffff', '#bfe9ff'), size, start: round(i * 0.03), life: secs(0.32), fade: true, expand: grow(1.2, 0.32) });
      });
      blade.add('arc', 'Sparks', { count: 10, params: { angle: 150 }, scale: all(1.5), ...glow('#fff3c4', '#8fd3ff'), size: 0.12, start: 0.08, life: secs(0.45), fade: true, expand: grow(1.7, 0.45), spread: 0.6 });
    },
  },
  {
    id: 'rain', name: 'Rain', about: 'A grey cloud, and drops that fall again and again.', color: '#6fb7ff',
    build: (k) => {
      k.add('cloud3d', 'Cloud', { count: 60, pos: [0, 4.2, 0], scale: [1.7, 1, 1.3], ...matt('#8a94a8', '#5e6678'), size: 0.75, size2: 1.1, life: secs(4), fade: true, fadeIn: true });
      k.add('flat-scatter', 'Drops', { count: 16, pos: [0, 3.8, 0], rot: FLAT, scale: [1.4, 1.1, 1], ...streak('#6fb7ff', '#cfe8ff'), blend: 1, size: 0.26, size2: 0.36, start: 0.4, life: secs(0.7), move: [0, -speed(3.7, 0.7), 0], spread: 0.25, repeat: 10, every: 0.3 });
    },
  },
  {
    id: 'snow', name: 'Snow', about: 'Flakes drift down slowly, a little to the side.', color: '#e8f4ff',
    build: (k) => {
      k.add('flat-scatter', 'Flakes', { count: 16, pos: [0, 3.6, 0], rot: FLAT, scale: all(1.8), ...glow('#ffffff', '#d9ecff'), blend: 1, size: 0.16, size2: 0.26, life: secs(2.4), fade: true, fadeIn: true, move: [speed(0.4, 2.4), -speed(3.4, 2.4), 0], spread: 0.15, repeat: 9, every: 0.45 });
    },
  },
  {
    id: 'magic-circle', name: 'Magic circle', about: 'Two rings and a star on the ground, runes that circle, motes that rise.', color: '#b98cff',
    build: (k) => {
      const flat = k.group('Circle', { pos: [0, 0.08, 0], rot: FLAT });
      flat.add('circle', 'Outer ring', { count: 40, scale: all(1.8), ...glow('#b98cff', '#7a5cff'), size: 0.26, life: secs(4), fade: true, fadeIn: true });
      flat.add('two-triangles', 'Star', { count: 48, scale: all(1.75), ...glow('#e6d4ff', '#b98cff'), size: 0.18, life: secs(4), fade: true, fadeIn: true });
      flat.add('circle', 'Inner ring', { count: 20, scale: all(0.8), ...glow('#7a5cff', '#47c8ff'), size: 0.22, life: secs(4), fade: true, fadeIn: true });
      // six runes in a ring that turns once: the only thing here that travels between keys
      flat.add('circle', 'Runes', { count: 6, scale: all(1.3), color: '#ffe9a8', color2: '#e6d4ff', texture: 'effect_5', blend: 2, size: 0.5, life: secs(4), fade: true, fadeIn: true, spin: true, keys: [{ t: 4, rot: [0, 0, 360], scale: all(1.3), ease: 'linear' }] });
      k.add('disc', 'Motes', { count: 10, pos: [0, 0.2, 0], rot: FLAT, scale: all(1.5), ...glow('#e6d4ff', '#7a5cff'), size: 0.14, start: 0.4, life: secs(1.6), fade: true, move: [0, speed(1.8, 1.6), 0], repeat: 3, every: 1 });
    },
  },
  {
    id: 'shield', name: 'Shield', about: 'A bubble of light around the player that swells a little and fades.', color: '#59d0ff',
    build: (k) => {
      k.add('sphere', 'Bubble', { count: 80, pos: [0, 1.1, 0], scale: all(1.25), ...glow('#59d0ff', '#c9f3ff'), size: 0.2, size2: 0.3, life: secs(3), fade: true, fadeIn: true, expand: grow(1.12, 3) });
      k.add('circle', 'Base', { count: 28, pos: [0, 0.08, 0], rot: FLAT, scale: all(1.25), ...glow('#c9f3ff'), size: 0.24, life: secs(3), fade: true, fadeIn: true });
      k.add('circle', 'Flash ring', { count: 24, pos: [0, 1.1, 0], rot: FLAT, scale: all(0.3), ...glow('#ffffff'), size: 0.2, life: secs(0.4), fade: true, expand: grow(4.2, 0.4) });
    },
  },
  {
    id: 'shockwave', name: 'Shockwave', about: 'Two rings race outwards along the ground, dust behind them.', color: '#9fd8ff',
    build: (k) => {
      flash(k, [0, 0.3, 0], 2, 0, '#eaf6ff');
      k.add('circle', 'Wave', { count: 40, pos: [0, 0.12, 0], rot: FLAT, scale: all(0.4), ...glow('#ffffff', '#9fd8ff'), size: 0.3, life: secs(0.7), fade: true, expand: grow(9, 0.7) });
      k.add('circle', 'Second wave', { count: 32, pos: [0, 0.12, 0], rot: FLAT, scale: all(0.4), ...glow('#9fd8ff', '#5aa8ff'), size: 0.22, start: 0.15, life: secs(0.7), fade: true, expand: grow(7, 0.7) });
      k.add('circle', 'Dust', { count: 20, pos: [0, 0.2, 0], rot: FLAT, scale: all(0.5), ...matt('#b9ad9a', '#7d7466'), size: 0.22, size2: 0.4, start: 0.05, life: secs(1), fade: true, expand: grow(5, 1), move: [0, speed(0.6, 1), 0], spread: 0.35 });
    },
  },
  {
    id: 'fire-pillar', name: 'Fire pillar', about: 'Flames shoot up in a column, embers fly off.', color: '#ff5a1e',
    build: (k) => {
      k.add('circle', 'Base', { count: 20, pos: [0, 0.1, 0], rot: FLAT, scale: all(0.75), ...glow('#ff5a1e', '#ffb02e'), size: 0.3, life: secs(2.2), fade: true, fadeIn: true });
      k.add('disc', 'Flames', { count: 12, pos: [0, 0.15, 0], rot: FLAT, scale: all(0.55), ...matt('#ff9a1e', '#e23a12'), size: 0.4, size2: 0.65, life: secs(0.8), fade: true, move: [0, speed(2.8, 0.8), 0], spread: 0.25, repeat: 9, every: 0.18 });
      k.add('disc', 'Heart of the fire', { count: 5, pos: [0, 0.15, 0], rot: FLAT, scale: all(0.25), ...matt('#fff3a6', '#ffd24a'), size: 0.3, size2: 0.45, life: secs(0.6), fade: true, move: [0, speed(2, 0.6), 0], spread: 0.15, repeat: 9, every: 0.18 });
      k.add('disc', 'Embers', { count: 6, pos: [0, 0.6, 0], rot: FLAT, scale: all(0.5), ...glow('#ffd24a', '#ff5a1e'), size: 0.16, start: 0.2, life: secs(1.1), fade: true, move: [0, speed(3.6, 1.1), 0], spread: 0.9, repeat: 5, every: 0.35 });
    },
  },
  {
    id: 'lightning', name: 'Lightning', about: 'A dark cloud, a bolt that flickers twice, sparks where it strikes.', color: '#fff9c4',
    build: (k) => {
      k.add('fill-cloud', 'Cloud', { count: 46, pos: [0, 5.1, 0], scale: [1.8, 1.5, 1], ...matt('#5b6272', '#3b4150'), size: 0.8, size2: 1.1, life: secs(1.6), fade: true, fadeIn: true });
      k.add('lightning', 'Bolt', { count: 34, pos: [0, 2.35, 0], scale: [1.1, 2.25, 1], ...glow('#ffffff', '#bfe1ff'), size: 0.3, size2: 0.45, start: 0.5, life: secs(0.16), repeat: 2, every: 0.28 });
      flash(k, [0, 0.4, 0], 2.4, 0.5, '#eaf6ff');
      k.add('circle', 'Sparks', { count: 16, pos: [0, 0.2, 0], rot: FLAT, scale: all(0.3), ...glow('#fff9c4', '#8fd3ff'), size: 0.16, start: 0.5, life: secs(0.5), fade: true, expand: grow(6, 0.5), move: [0, speed(0.8, 0.5), 0], gravity: pull(0.8, 0.5), spread: 0.5 });
    },
  },
  {
    id: 'confetti', name: 'Confetti', about: 'Two bursts in all the colours of the rainbow that fall back down.', color: '#ff4d6d',
    build: (k) => {
      k.add('dome', 'Burst', { count: 60, pos: [0, 0.3, 0], scale: all(0.3), ...matt('#ff4d6d'), shade: 'rainbow-round', size: 0.14, size2: 0.22, life: secs(2.2), fade: true, expand: grow(11, 2.2), move: [0, speed(5, 2.2), 0], gravity: pull(5.5, 2.2), spread: 0.6 });
      k.add('dome', 'Second burst', { count: 40, pos: [0, 0.3, 0], scale: all(0.3), ...matt('#47c8ff'), shade: 'rainbow-up', size: 0.14, size2: 0.22, start: 0.35, life: secs(2), fade: true, expand: grow(8, 2), move: [0, speed(4, 2), 0], gravity: pull(4.6, 2), spread: 0.8 });
    },
  },
  {
    id: 'hearts', name: 'Hearts', about: 'A big heart swells, little hearts float up.', color: '#ff7a9c',
    build: (k) => {
      k.add('heart', 'Big heart', { count: 30, pos: [0, 1.5, 0], scale: all(0.7), color: '#ff4d6d', color2: '#ff9eb5', texture: 'heart', size: 0.3, life: secs(1.6), fade: true, fadeIn: true, expand: grow(1.35, 1.6) });
      k.add('disc', 'Little hearts', { count: 8, pos: [0, 0.6, 0], rot: FLAT, scale: all(0.8), color: '#ff4d6d', color2: '#ffc2d1', texture: 'heart', size: 0.35, size2: 0.55, start: 0.2, life: secs(1.5), fade: true, fadeIn: true, move: [0, speed(2, 1.5), 0], spread: 0.3, repeat: 4, every: 0.4 });
    },
  },
  {
    id: 'pickup', name: 'Pickup +1', about: 'A twinkle, a ring and a +1 that rises. Type your own number.', color: '#ffd24a',
    build: (k) => {
      k.add('compass-star', 'Twinkle', { count: 32, pos: [0, 0.9, 0], scale: all(0.45), ...glow('#fff6b0', '#ffd24a'), size: 0.2, life: secs(0.45), fade: true, expand: grow(1.8, 0.45) });
      k.add('circle', 'Ring', { count: 14, pos: [0, 0.5, 0], rot: FLAT, scale: all(0.45), ...glow('#ffd24a', '#ffffff'), size: 0.2, life: secs(0.7), fade: true, expand: grow(2.2, 0.7), move: [0, speed(1.4, 0.7), 0] });
      k.add(TEXT, 'Plus one', { words: { text: '+1', style: 'line' }, count: 26, pos: [0, 1.5, 0], scale: all(0.7), ...matt('#ffe14a', '#fff6b0'), size: 0.13, start: 0.1, life: secs(1.2), fade: true, move: [0, speed(1.1, 1.2), 0] });
    },
  },
  {
    id: 'smoke', name: 'Smoke puff', about: 'A puff that spreads and rises, a ring along the ground.', color: '#c2c7d1',
    build: (k) => {
      k.add('sphere', 'Puff', { count: 30, pos: [0, 0.7, 0], scale: all(0.35), ...matt('#d5d9e2', '#8d94a3'), size: 0.5, size2: 0.9, life: secs(1.5), fade: true, expand: grow(3.6, 1.5), move: [0, speed(0.9, 1.5), 0], spread: 0.2 });
      k.add('circle', 'Ground ring', { count: 16, pos: [0, 0.15, 0], rot: FLAT, scale: all(0.4), ...matt('#c2c7d1', '#8d94a3'), size: 0.35, size2: 0.55, life: secs(0.9), fade: true, expand: grow(4, 0.9) });
    },
  },
  {
    id: 'vortex', name: 'Vortex', about: 'A dark hole on the ground that pulls a spiral of dust in.', color: '#7a5cff',
    build: (k) => {
      const whirl = k.group('Whirl', { pos: [0, 0.25, 0], rot: FLAT });
      whirl.add('spiral', 'Arms', { count: 40, scale: all(1.7), ...glow('#a855ff', '#47c8ff'), size: 0.22, life: secs(0.9), fadeIn: true, expand: grow(0.08, 0.9), repeat: 4, every: 0.6 });
      whirl.add('circle', 'Rim', { count: 24, scale: all(1.8), ...glow('#7a5cff', '#e6d4ff'), size: 0.2, life: secs(3), fade: true, fadeIn: true });
      whirl.add('disc', 'Hole', { count: 10, scale: all(0.35), ...matt('#1b1030', '#3a2466'), size: 0.6, size2: 0.8, life: secs(3), fade: true, fadeIn: true });
      k.add('sphere', 'Dust', { count: 18, pos: [0, 0.9, 0], scale: all(2), ...glow('#e6d4ff', '#7a5cff'), size: 0.14, start: 0.3, life: secs(0.8), fadeIn: true, expand: grow(0.1, 0.8), repeat: 3, every: 0.7 });
    },
  },
  {
    id: 'beam', name: 'Light beam', about: 'A column of light from the sky, a ring at its foot.', color: '#fff3b0',
    build: (k) => {
      k.add('line', 'Light', { count: 12, pos: [0, 2.6, 0], rot: UPRIGHT, scale: all(2.5), ...matt('#5c4d1c', '#40340f'), blend: 2, size: 0.9, size2: 1.1, life: secs(1.6), fade: true, fadeIn: true });
      k.add('line', 'Beam', { count: 16, pos: [0, 2.6, 0], rot: UPRIGHT, scale: all(2.5), ...streak('#fffbe6', '#ffe27a'), size: 1, size2: 1.2, life: secs(1.6), fade: true, fadeIn: true });
      k.add('circle', 'Ring', { count: 24, pos: [0, 0.1, 0], rot: FLAT, scale: all(0.5), ...glow('#fff3b0', '#ffffff'), size: 0.24, start: 0.2, life: secs(0.8), fade: true, expand: grow(3.4, 0.8) });
      k.add('line', 'Motes', { count: 8, pos: [0, 2.6, 0], rot: UPRIGHT, scale: all(2.4), ...glow('#ffffff', '#ffe27a'), size: 0.14, start: 0.2, life: secs(0.9), fade: true, move: [0, -speed(1.5, 0.9), 0], spread: 0.5, repeat: 3, every: 0.35 });
    },
  },
  {
    id: 'ice', name: 'Ice burst', about: 'A crystal of ice, shards that fly off, frost along the ground.', color: '#9fe3ff',
    build: (k) => {
      k.add('crystal', 'Crystal', { count: 60, pos: [0, 1.15, 0], scale: [0.75, 1.1, 0.75], ...glow('#bfefff', '#5ab8ff'), size: 0.22, life: secs(2.2), fade: true });
      k.add('circle', 'Frost', { count: 28, pos: [0, 0.1, 0], rot: FLAT, scale: all(0.5), ...glow('#ffffff', '#bfefff'), blend: 1, size: 0.26, life: secs(0.5), fade: true, expand: grow(3.4, 0.5) });
      k.add('sphere', 'Shards', { count: 30, pos: [0, 1, 0], scale: all(0.3), ...glow('#e8fbff', '#7fd0ff'), size: 0.18, life: secs(0.8), fade: true, expand: grow(7.5, 0.8), gravity: pull(0.7, 0.8), spread: 0.4 });
      k.add('disc', 'Cold mist', { count: 14, pos: [0, 0.2, 0], rot: FLAT, scale: all(1.1), ...matt('#d6f4ff', '#9fd8ff'), size: 0.14, size2: 0.24, start: 0.3, life: secs(1.8), fade: true, fadeIn: true, expand: grow(1.5, 1.8), move: [0, speed(0.5, 1.8), 0] });
    },
  },
  {
    id: 'splash', name: 'Water splash', about: 'Drops jump up in a crown and fall back, ripples run outwards.', color: '#7cc4ff',
    build: (k) => {
      k.add('circle', 'Crown', { count: 22, pos: [0, 0.15, 0], rot: FLAT, scale: all(0.3), color: '#7cc4ff', color2: '#e3f4ff', texture: 'bubble', size: 0.2, size2: 0.3, life: secs(1), fade: true, expand: grow(6, 1), move: [0, speed(3.2, 1), 0], gravity: pull(3.3, 1), spread: 0.3 });
      k.add('line', 'Jet', { count: 6, pos: [0, 0.5, 0], rot: UPRIGHT, scale: all(0.3), color: '#e3f4ff', color2: '#7cc4ff', texture: 'bubble', size: 0.22, size2: 0.32, life: secs(0.9), fade: true, move: [0, speed(4, 0.9), 0], gravity: pull(3.6, 0.9), spread: 0.25 });
      k.add('circle', 'Ripples', { count: 24, pos: [0, 0.08, 0], rot: FLAT, scale: all(0.4), ...matt('#cfe8ff', '#7cc4ff'), size: 0.14, start: 0.1, life: secs(0.9), fade: true, expand: grow(4.5, 0.9), repeat: 2, every: 0.35 });
    },
  },
  {
    id: 'countdown', name: 'Countdown', about: '3, 2, 1, GO! One a second, each swells and fades. Type your own words.', color: '#ffffff',
    build: (k) => {
      ['3', '2', '1'].forEach((sign, i) => k.add(TEXT, sign, {
        words: { text: sign, style: 'outline' }, count: 40, pos: [0, 2, 0], scale: all(1.5), ...matt('#ffffff', '#ffe14a'), size: 0.16, start: i, life: secs(0.85), fade: true, expand: grow(1.3, 0.85),
      }));
      k.add(TEXT, 'GO!', { words: { text: 'GO!', style: 'outline' }, count: 96, pos: [0, 2, 0], scale: all(1.3), ...matt('#5dff8f', '#e2fff0'), size: 0.16, start: 3, life: secs(1.2), fade: true, expand: grow(1.25, 1.2) });
      k.add('circle', 'Ring', { count: 28, pos: [0, 2, 0], scale: all(0.6), ...glow('#5dff8f', '#ffffff'), size: 0.24, start: 3, life: secs(0.6), fade: true, expand: grow(5, 0.6) });
    },
  },
];

/** The ready-made effects as the page lists them: { id, name, about, color }. */
export const READY = EFFECTS.map(({ id, name, about, color }) => ({ id, name, about, color }));

/**
 * The objects of an effect, new every time (ids of their own), the group that holds them first.
 * null for a name that is none.
 */
export function readyObjects(id) {
  const effect = EFFECTS.find((e) => e.id === id);
  if (!effect) return null;
  const k = kit(effect.name);
  effect.build(k);
  return sanitizeScene({ objects: k.list }).objects;
}
