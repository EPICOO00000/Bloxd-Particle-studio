// A small, per-scene recovery journal. It is separate from My scenes so a
// damaged or full journal can never prevent the scene itself from being saved.
export const REVISION_LIMIT = 8;
export const REVISION_BYTES = 1500000;
const prefix = 'bloxd-particle-studio.revisions.';
const keyOf = (id) => prefix + encodeURIComponent(id);

export function createRevisions(storage) {
  const read = (id) => {
    try {
      const raw = storage.getItem(keyOf(id));
      if (!raw || raw.length > REVISION_BYTES * 2) return [];
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list.filter((v) => v && Number.isFinite(v.time) && v.data && Array.isArray(v.data.objects)).slice(0, REVISION_LIMIT) : [];
    } catch { return []; }
  };
  return {
    list: read,
    // Keep the previous complete scene after the live scene was saved.
    save(id, raw) {
      if (!id || !raw || !Array.isArray(raw.objects)) return false;
      const data = { objects: raw.objects, code: raw.code, export: raw.export, sky: raw.sky, snap: raw.snap };
      let text;
      try { text = JSON.stringify(data); } catch { return false; }
      if (text.length > REVISION_BYTES) return false;
      const list = read(id);
      if (list.length && JSON.stringify(list[0].data) === text) return true;
      list.unshift({ time: Number.isFinite(raw.updated) && raw.updated > 0 ? raw.updated : Date.now(), data });
      while (list.length > 1 && (list.length > REVISION_LIMIT || JSON.stringify(list).length > REVISION_BYTES)) list.pop();
      if (JSON.stringify(list).length > REVISION_BYTES) return false;
      try { storage.setItem(keyOf(id), JSON.stringify(list)); return true; } catch { return false; }
    },
  };
}

/** Compare a journal entry with the current scene, without treating the open
 * state of a group in the scene list as an edit. Names are display-only. */
export function compareRevisions(previous, current) {
  const byId = (objects) => new Map((Array.isArray(objects) ? objects : []).filter((o) => o && typeof o.id === 'string').map((o) => [o.id, o]));
  const old = byId(previous?.objects), now = byId(current?.objects);
  const label = (o) => typeof o.name === 'string' && o.name.trim() ? o.name.trim().slice(0, 80) : 'Unnamed object';
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const added = [...now].filter(([id]) => !old.has(id)).map(([, o]) => label(o));
  const removed = [...old].filter(([id]) => !now.has(id)).map(([, o]) => label(o));
  const changed = [...now].filter(([id]) => old.has(id)).map(([id, o]) => {
    const before = old.get(id);
    const fields = [...new Set([...Object.keys(before), ...Object.keys(o)])].filter((key) => key !== 'open' && !same(before[key], o[key]));
    return { name: label(o), fields };
  }).filter((o) => o.fields.length);
  const settings = ['code', 'export', 'sky', 'snap'].filter((key) => !same(previous?.[key], current?.[key]));
  return { added, removed, changed, settings };
}
