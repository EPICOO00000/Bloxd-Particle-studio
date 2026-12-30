// Recently deleted scenes. A failed backup never reports success to the caller.
const KEY = 'bloxd-particle-studio.deleted-scenes.v1';
export const TRASH_LIMIT = 8;
const MAX_BYTES = 1500000;
export function createTrash(storage) {
  const list = () => {
    try { const text = storage.getItem(KEY); if (!text || text.length > MAX_BYTES * 2) return []; const data = JSON.parse(text); return Array.isArray(data) ? data.filter((x) => x && typeof x.id === 'string' && x.raw && Array.isArray(x.raw.objects)).slice(0, TRASH_LIMIT) : []; } catch { return []; }
  };
  const write = (items) => { try { const text = JSON.stringify(items); if (text.length > MAX_BYTES) return false; storage.setItem(KEY, text); return true; } catch { return false; } };
  return {
    list,
    save(id, raw) {
      if (!id || !raw || !Array.isArray(raw.objects)) return false;
      const items = [{ id, time: Date.now(), raw }, ...list().filter((x) => x.id !== id)].slice(0, TRASH_LIMIT);
      // Do not discard older backups merely because the new one is too large.
      return write(items);
    },
    remove(id) { return write(list().filter((x) => x.id !== id)); },
  };
}
