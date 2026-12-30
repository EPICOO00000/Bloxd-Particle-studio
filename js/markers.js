/** Bounded, untrusted scene annotations. Markers do not affect playback or export. */
export const MAX_MARKERS = 100;
export const MAX_MARKER_TIME = 6300;
export function sanitizeMarkers(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_MARKERS).flatMap((m) => {
    if (!m || typeof m !== 'object' || m.time === '' || m.time === null || !Number.isFinite(Number(m.time))) return [];
    const time = Math.round(Math.max(0, Math.min(MAX_MARKER_TIME, Number(m.time))) * 1000) / 1000;
    const label = typeof m.label === 'string' ? m.label.replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) : '';
    return [{ time, label: label || 'Marker' }];
  }).sort((a, b) => a.time - b.time);
}
