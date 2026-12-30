// Make an editable, exportable trail by sampling an object's existing motion.
// The samples are ordinary particles: nothing special is required in the game.
import { createGroup, createObject, isGroup, sceneTree, MAX_PLAYS } from './scene.js';
import { MAX_OBJECTS, uniqueName } from './edits.js';
import { markOf } from './library.js';
import { LIFE_PER_SECOND, MAX_START, staySeconds, planOf, piecesAt, applyMatrix } from './motion.js';

export const MAX_TRAIL_PARTICLES = 120;
const round = (n) => Number(n.toFixed(3)) + 0;
const valid = (value, min, max) => value !== '' && Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max;

/**
 * Bake emissions from the centre of one particle object or shape. Time and
 * positions come from the same motion plan as the preview/export, including
 * animated parents and repeats. Scatter is random, so this follows the centre,
 * not an individual randomly scattered particle. No input object is mutated.
 */
export function makeTrail(objects, id, { spacing = 0.25, length = 1, fade = true, linked = false, includeHidden = false, color = null, size = null } = {}) {
  if (!Array.isArray(objects)) return { error: 'The scene could not be read.' };
  const tree = sceneTree(objects);
  const source = tree.byId.get(id);
  if (!source || isGroup(source) || source.preset) return { error: 'Select one particle or shape, not a group or game effect.' };
  if (!includeHidden && tree.isHidden(source)) return { error: 'Show this object and its groups before making a trail.' };
  if (tree.chainOf(source).some((g) => g.liveTrail)) return { error: 'Detach this linked trail before using one of its particles as a source.' };
  if (!valid(spacing, 0.05, 10)) return { error: 'Spacing must be between 0.05 and 10 seconds.' };
  if (!valid(length, 0.1, 30)) return { error: 'Trail length must be between 0.1 and 30 seconds.' };
  if (color !== null && (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color))) return { error: 'Choose a valid trail colour.' };
  if (size !== null && !valid(size, 0.01, 50)) return { error: 'Trail size must be between 0.01 and 50.' };
  spacing = Number(spacing); length = Number(length);
  color = color === null ? null : color.toLowerCase(); size = size === null ? null : Number(size);
  const plays = [source, ...tree.chainOf(source)].reduce((n, o) => n * o.repeat, 1);
  if (plays > MAX_PLAYS) return { error: 'This object repeats too many times to make a trail. Reduce its repeats first.' };
  const paths = tree.playsOf(source);
  const perPlay = Math.ceil(staySeconds(source) / spacing - 1e-9);
  if (perPlay * paths.length > MAX_TRAIL_PARTICLES) return { error: `A trail can have at most ${MAX_TRAIL_PARTICLES} particles. Increase the spacing or reduce the duration or repeats.` };
  if (objects.length + 1 + perPlay * paths.length > MAX_OBJECTS) return { error: `A scene can hold ${MAX_OBJECTS} objects and groups. Make room or increase the spacing.` };
  const samples = [];
  for (const play of paths) {
    if (play.start + Math.max(0, perPlay - 1) * spacing > MAX_START + 1e-9) return { error: `A trail particle cannot start after ${MAX_START} seconds. Shorten the animation or its repeats.` };
    const plan = planOf(source, play);
    for (let i = 0; i < perPlay; i++) {
      const time = play.start + i * spacing;
      const shown = piecesAt(plan, time * LIFE_PER_SECOND);
      if (!shown.length) continue;
      const { piece, u, w } = shown[0];
      const pos = applyMatrix(piece.P, [0, 0, 0]);
      if (piece.V && u) {
        const v = applyMatrix(piece.V, [0, 0, 0]);
        for (let axis = 0; axis < 3; axis++) pos[axis] += v[axis] * u;
      }
      if (piece.g && w) for (let axis = 0; axis < 3; axis++) pos[axis] += piece.g[axis] * w;
      if (pos.some((v) => !Number.isFinite(v) || Math.abs(v) > 500)) return { error: 'The trail goes outside the supported 500-block range.' };
      samples.push({ time: round(time), pos: pos.map(round) });
    }
  }
  if (!samples.length) return { error: 'No visible trail points were found. Check the object timing.' };
  const group = createGroup({ name: uniqueName(objects, `${source.name.slice(0, 32)} trail`), pos: [0, 0, 0] });
  const dots = samples.map((sample, i) => createObject('point', {
    name: `Trail ${i + 1}`, parent: group.id, pos: sample.pos, start: sample.time,
    texture: source.texture, color: color ?? source.color, color2: color === null ? source.color2 : null, blend: source.blend,
    size: size ?? source.size, size2: size === null ? source.size2 : null, life: length * LIFE_PER_SECOND, fade: !!fade,
  }));
  const result = [...objects, group, ...dots];
  if (linked) group.liveTrail = { source: id, spacing, length, fade: !!fade, ...(color !== null ? { color } : {}), ...(size !== null ? { size } : {}), signature: trailSignature(group, result) };
  return { objects: result, id: group.id, count: dots.length };
}

// A signature of the managed group and its contents, but not their IDs, names
// of the group, fold state or visibility. It survives file and share remapping.
const canonical = (v) => {
  if (Array.isArray(v)) return v.map(canonical);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.keys(v).sort().filter((k) => k !== 'id' && k !== 'parent' && k !== 'liveTrail' && k !== 'open').map((k) => [k, canonical(v[k])]));
};
export function trailSignature(group, objects) {
  const tr = sceneTree(objects);
  const members = tr.insideOf(group);
  return markOf(JSON.stringify([!!group.parent, group.pos, group.rot, group.scale, group.start, group.repeat, group.every, group.keys, group.spin, members.map(canonical)]));
}

// Cache avoids rebuilding every time the viewport is redrawn or play advances.
const cache = new Map();
/** Refresh linked trails after edits. Editing a managed trail, deleting its
 * source, or exceeding a limit safely detaches it as an ordinary snapshot. */
export function syncTrails(objects) {
  let result = objects;
  const notices = [];
  for (const original of objects.filter((o) => o && o.liveTrail)) {
    const group = result.find((o) => o.id === original.id);
    if (!group || !group.liveTrail) continue;
    const t = group.liveTrail;
    const tree = sceneTree(result);
    const members = tree.insideOf(group);
    const signature = trailSignature(group, result);
    const source = tree.byId.get(t.source);
    let reason = '';
    if (signature !== t.signature) reason = 'its particles or placement were edited';
    else if (!source || isGroup(source) || source.preset || source.id === group.id || tree.chainOf(source).some((p) => p.id === group.id || p.liveTrail)) reason = 'its source is no longer available';
    if (reason) {
      const detached = { ...group }; delete detached.liveTrail;
      result = result.map((o) => o === group ? detached : o);
      cache.delete(group.id);
      notices.push(`"${group.name}" was detached because ${reason}. Its particles are kept.`);
      continue;
    }
    const sourceKey = JSON.stringify([t.source, t.spacing, t.length, t.fade, t.color, t.size, source, ...tree.chainOf(source)]);
    const previous = cache.get(group.id);
    if (previous && previous.sourceKey === sourceKey && previous.signature === signature) continue;
    const memberIds = new Set(members.map((o) => o.id));
    const base = result.filter((o) => o.id !== group.id && !memberIds.has(o.id));
    const made = makeTrail(base, source.id, { spacing: t.spacing, length: t.length, fade: t.fade, color: t.color ?? null, size: t.size ?? null, includeHidden: true });
    if (made.error) {
      const detached = { ...group }; delete detached.liveTrail;
      result = result.map((o) => o === group ? detached : o);
      cache.delete(group.id);
      notices.push(`"${group.name}" was detached: ${made.error} Its previous particles are kept.`);
      continue;
    }
    const generated = made.objects.slice(base.length + 1).map((o, i) => ({ ...o, id: members[i]?.id || o.id, parent: group.id }));
    const next = result.filter((o) => !memberIds.has(o.id));
    const at = next.findIndex((o) => o.id === group.id);
    next.splice(at + 1, 0, ...generated);
    const nextSignature = trailSignature(group, next);
    group.liveTrail = { ...t, signature: nextSignature };
    result = next;
    if (cache.size > 1000) cache.clear();
    cache.set(group.id, { sourceKey, signature: nextSignature });
  }
  return { objects: result, notices };
}
