// Reusable trail designs are kept in this browser, independently of scenes.
import { newId } from './scene.js';

export const TRAIL_PRESETS_KEY = 'bloxd-particle-studio.trail-presets.v1';
export const MAX_TRAIL_PRESETS = 50;
const MAX_BYTES = 50000;
const validNumber = (v, min, max) => v !== '' && v !== null && v !== undefined && Number.isFinite(Number(v)) && Number(v) >= min && Number(v) <= max;
const nameOf = (v) => typeof v === 'string' ? v.replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) : '';

/** Validate rather than silently changing a design the user intended to save. */
export function validateTrailPreset(raw) {
  if (!raw || typeof raw !== 'object' || !validNumber(raw.spacing, 0.05, 10)) return { error: 'Spacing must be between 0.05 and 10 seconds.' };
  if (!validNumber(raw.length, 0.1, 30)) return { error: 'Trail length must be between 0.1 and 30 seconds.' };
  if (typeof raw.fade !== 'boolean') return { error: 'Choose whether the trail fades.' };
  if (raw.color !== null && (typeof raw.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(raw.color))) return { error: 'Choose a valid trail colour.' };
  if (raw.size !== null && !validNumber(raw.size, 0.01, 50)) return { error: 'Trail size must be between 0.01 and 50.' };
  return { design: { spacing: Number(raw.spacing), length: Number(raw.length), fade: raw.fade, color: raw.color === null ? null : raw.color.toLowerCase(), size: raw.size === null ? null : Number(raw.size) } };
}

export function createTrailPresets(storage) {
  const list = () => {
    try {
      const text = storage.getItem(TRAIL_PRESETS_KEY);
      if (!text || text.length > MAX_BYTES) return [];
      const raw = JSON.parse(text);
      if (!Array.isArray(raw)) return [];
      const seen = new Set(), entries = [];
      for (const item of raw.slice(0, MAX_TRAIL_PRESETS)) {
        if (!item || typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) || seen.has(item.id)) continue;
        const name = nameOf(item.name), checked = validateTrailPreset(item.design);
        if (!name || checked.error) continue;
        seen.add(item.id); entries.push({ id: item.id, name, design: checked.design });
      }
      return entries;
    } catch { return []; }
  };
  const write = (items) => {
    try {
      const text = JSON.stringify(items);
      if (text.length > MAX_BYTES) return false;
      storage.setItem(TRAIL_PRESETS_KEY, text); return true;
    } catch { return false; }
  };
  return {
    list,
    add(rawName, design) {
      const name = nameOf(rawName);
      if (!name) return { error: 'Enter a preset name.' };
      const checked = validateTrailPreset(design);
      if (checked.error) return checked;
      const items = list();
      if (items.length >= MAX_TRAIL_PRESETS) return { error: `You can save up to ${MAX_TRAIL_PRESETS} trail presets.` };
      if (items.some((p) => p.name.toLowerCase() === name.toLowerCase())) return { error: 'A preset with that name already exists. Choose another name.' };
      let id = newId();
      while (items.some((p) => p.id === id)) id = newId();
      const entry = { id, name, design: checked.design };
      if (!write([...items, entry])) return { error: 'Could not save the preset. Browser storage may be full or unavailable.' };
      return { entry };
    },
    remove(id) {
      const items = list();
      if (!items.some((p) => p.id === id)) return { error: 'That preset no longer exists.' };
      if (!write(items.filter((p) => p.id !== id))) return { error: 'Could not delete the preset. Browser storage may be full or unavailable.' };
      return {};
    },
  };
}
