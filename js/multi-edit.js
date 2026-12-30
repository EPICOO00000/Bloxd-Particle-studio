// Change the starting appearance of selected particle objects, including those
// inside selected groups. Effects are excluded: their look belongs to Bloxd.
import { sceneTree, TEXTURES } from './scene.js';
import { MAX_START } from './motion.js';

export function multiEdit(objects, ids, change) {
  const tree = sceneTree(objects);
  const targets = new Set();
  for (const id of ids) {
    const node = tree.byId.get(id);
    if (node) for (const leaf of tree.leavesOf(node)) if (!leaf.preset) targets.add(leaf.id);
  }
  const { field, value } = change || {};
  if (field === 'texture' && !TEXTURES.includes(value)) return { error: 'Choose a texture.' };
  if (field === 'color' && (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value))) return { error: 'Choose a colour.' };
  if (field === 'size' && (value === '' || !Number.isFinite(Number(value)) || Number(value) < 0.01 || Number(value) > 50)) return { error: 'Size must be between 0.01 and 50.' };
  if (field === 'start' && (value === '' || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > MAX_START)) return { error: `Start must be between 0 and ${MAX_START} seconds.` };
  if (field === 'life' && (value === '' || !Number.isFinite(Number(value)) || Number(value) < 0.05 || Number(value) > 1000)) return { error: 'Lifetime must be between 0.05 and 1000.' };
  if (!['texture', 'color', 'size', 'start', 'life'].includes(field)) return { error: 'Choose a setting.' };
  if (!targets.size) return { error: 'Select a particle or shape, or a group containing them.' };
  let changed = 0;
  const updated = objects.map((o) => {
    if (!targets.has(o.id)) return o;
    const next = ['size', 'start', 'life'].includes(field) ? Number(value) : field === 'color' ? value.toLowerCase() : value;
    // For a random size range, preserve its valid upper bound.
    const size2 = field === 'size' && o.size2 !== null ? Math.max(o.size2, next) : o.size2;
    if (o[field] === next && o.size2 === size2) return o;
    changed++;
    return { ...o, [field]: next, ...(field === 'size' ? { size2 } : {}) };
  });
  return { objects: updated, changed, targets: targets.size };
}

/** Replace matching starting colours or textures throughout a scene, hidden objects included. */
export function replaceAppearance(objects, field, from, to) {
  if (!['texture', 'color'].includes(field)) return { error: 'Choose a colour or texture.' };
  if (field === 'color') {
    if (typeof from !== 'string' || !/^#[0-9a-f]{6}$/i.test(from)) return { error: 'Choose a colour to find.' };
    from = from.toLowerCase();
  }
  const ids = objects.filter((o) => !o.preset && o[field] === from).map((o) => o.id);
  if (!ids.length) return { error: 'No matching particle objects found.' };
  return multiEdit(objects, ids, { field, value: to });
}
