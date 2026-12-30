// Reusable objects and groups, kept in this browser independently of scenes.
import { sceneTree, sanitizeScene, newId } from './scene.js';
import { topNodes, MAX_OBJECTS } from './edits.js';

export const OBJECT_LIBRARY_LIMIT = 60;
const KEY = 'bloxd-particle-studio.object-library.v1';
const MAX_BYTES = 1500000;
const copy = (v) => JSON.parse(JSON.stringify(v));
const label = (v, fallback) => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, 40) || fallback : fallback;

export function captureObjects(objects, ids) {
  const tree = sceneTree(objects);
  const tops = topNodes(objects, ids);
  if (!tops.length) return { error: 'Select an object or group first.' };
  if (tops.some((n) => tree.parentOf(n))) return { error: 'Select the outer group first, so its placement and animation are kept.' };
  const selected = new Set(tops.flatMap((n) => [n, ...tree.insideOf(n)]).map((n) => n.id));
  const captured = copy(objects.filter((n) => selected.has(n.id)));
  for (const n of captured) if (n.liveTrail && !selected.has(n.liveTrail.source)) delete n.liveTrail;
  return { objects: captured, ids: tops.map((n) => n.id) };
}

export function insertObjects(objects, raw) {
  if (!raw || !Array.isArray(raw.objects) || !raw.objects.length || raw.objects.length > MAX_OBJECTS) return { error: 'That saved item is invalid.' };
  let saved;
  try { saved = sanitizeScene({ objects: raw.objects }).objects; } catch { return { error: 'That saved item could not be read.' }; }
  if (saved.length !== raw.objects.length || objects.length + saved.length > MAX_OBJECTS) return { error: `A scene can hold ${MAX_OBJECTS} objects and groups; there is not enough room.` };
  const used = new Set(objects.map((n) => n.id));
  const fresh = new Map();
  for (const n of saved) {
    let id; do { id = newId(); } while (used.has(id));
    used.add(id); fresh.set(n.id, id);
  }
  const inserted = saved.map((n) => {
    const item = { ...copy(n), id: fresh.get(n.id), parent: fresh.get(n.parent) || null };
    if (item.liveTrail) {
      if (fresh.has(item.liveTrail.source)) item.liveTrail.source = fresh.get(item.liveTrail.source);
      else delete item.liveTrail;
    }
    return item;
  });
  const ids = inserted.filter((n) => !n.parent).map((n) => n.id);
  if (!ids.length) return { error: 'That saved item has no outer object.' };
  return { objects: [...objects, ...inserted], ids };
}

export function createObjectLibrary(storage) {
  const list = () => {
    try {
      const text = storage.getItem(KEY);
      if (!text || text.length > MAX_BYTES * 2) return [];
      const raw = JSON.parse(text);
      return Array.isArray(raw) ? raw.filter((x) => x && typeof x.id === 'string' && Array.isArray(x.objects) && x.objects.length > 0 && x.objects.length <= MAX_OBJECTS).slice(0, OBJECT_LIBRARY_LIMIT).map((x) => ({ ...x, name: label(x.name, 'Saved item'), folder: label(x.folder, 'Unfiled'), picture: typeof x.picture === 'string' && x.picture.length <= 100000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(x.picture) ? x.picture : '' })) : [];
    } catch { return []; }
  };
  const write = (items) => {
    try { const text = JSON.stringify(items); if (text.length > MAX_BYTES) return false; storage.setItem(KEY, text); return true; } catch { return false; }
  };
  return {
    list,
    add(name, folder, objects, picture = '') {
      if (!Array.isArray(objects) || !objects.length || objects.length > MAX_OBJECTS) return { error: 'Select a valid object or group first.' };
      const items = list();
      if (items.length >= OBJECT_LIBRARY_LIMIT) return { error: `The library holds up to ${OBJECT_LIBRARY_LIMIT} items.` };
      const entry = { id: newId(), name: label(name, 'Saved item'), folder: label(folder, 'Unfiled'), objects: copy(objects),
        picture: typeof picture === 'string' && /^data:image\/jpeg;base64,/.test(picture) && picture.length <= 100000 ? picture : '' };
      if (!write([entry, ...items])) return { error: 'Could not save the item: browser storage may be full or unavailable.' };
      return { entry };
    },
    remove(id) {
      const items = list();
      if (!items.some((x) => x.id === id)) return false;
      return write(items.filter((x) => x.id !== id));
    },
  };
}
