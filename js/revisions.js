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
    // Writes the previous complete scene before the current scene is replaced.
    save(id, raw) {
      if (!id || !raw || !Array.isArray(raw.objects)) return false;
      const data = { objects: raw.objects, code: raw.code, export: raw.export, sky: raw.sky, snap: raw.snap };
      let text;
      try { text = JSON.stringify(data); } catch { return false; }
      if (text.length > REVISION_BYTES) return false;
      const list = read(id);
      if (list.length && JSON.stringify(list[0].data) === text) return true;
      list.unshift({ time: Number.isFinite(raw.updated) && raw.updated > 0 ? raw.updated : Date.now(), data });
      while (list.length > REVISION_LIMIT || JSON.stringify(list).length > REVISION_BYTES) list.pop();
      try { storage.setItem(keyOf(id), JSON.stringify(list)); return true; } catch { return false; }
    },
  };
}
