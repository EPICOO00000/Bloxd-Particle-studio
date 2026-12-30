// Pure helpers for the sketch pad. Points are in its 640 x 400 coordinate space.
import { MAX_NODES } from './forms.js';
export const SKETCH_WIDTH = 640;
export const SKETCH_HEIGHT = 400;
export const SKETCH_SCALE = 50; // pixels per block

export function sketchPoint(x, y, snap = false) {
  let a = (Math.max(0, Math.min(SKETCH_WIDTH, x)) - SKETCH_WIDTH / 2) / SKETCH_SCALE;
  let b = (SKETCH_HEIGHT / 2 - Math.max(0, Math.min(SKETCH_HEIGHT, y))) / SKETCH_SCALE;
  if (snap) { a = Math.round(a * 2) / 2; b = Math.round(b * 2) / 2; }
  return [Number(a.toFixed(3)) + 0, Number(b.toFixed(3)) + 0, 0];
}

// Downsample by evenly spaced indices, keeping both ends and the order.
export function sketchNodes(points, mirror = false) {
  if (!Array.isArray(points)) return [];
  let clean = points.filter((p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite))
    .filter((p, i, a) => !i || p.some((v, k) => v !== a[i - 1][k]));
  const limit = mirror ? Math.floor(MAX_NODES / 2) : MAX_NODES;
  if (clean.length > limit) clean = Array.from({ length: limit }, (_, i) => clean[Math.round(i * (clean.length - 1) / (limit - 1))]);
  if (mirror) clean = [...clean, ...clean.slice().reverse().map(([x,y,z]) => [-x || 0,y,z])];
  return clean;
}

/** Remove source points near the eraser, including their mirrored copies. */
export function eraseSketchPoints(points, point, mirror = false, radius = 0.3) {
  if (!Array.isArray(points) || !Array.isArray(point) || !point.slice(0, 2).every(Number.isFinite)) return points;
  return points.filter((q) => Math.hypot(q[0] - point[0], q[1] - point[1]) > radius
    && (!mirror || Math.hypot(-q[0] - point[0], q[1] - point[1]) > radius));
}
