// Turn an existing drawn path into ordinary editable animation keys.
import { sceneTree, localPoints, isGroup } from './scene.js';
import { PATH } from './forms.js';
import { MAX_KEYS, MIN_KEY_GAP, viewMatrix, mulAffine, flipZ, applyMatrix } from './motion.js';
import { invAffine } from './edits.js';

const rounded = (n) => Number(n.toFixed(3)) + 0;
export function animateAlongPath(objects, sourceId, pathId, { seconds = 3, steps = 8 } = {}) {
  const tr = sceneTree(objects);
  const source = tr.byId.get(sourceId), path = tr.byId.get(pathId);
  if (!source || source.preset) return { error: 'Select a particle, shape or group to animate.' };
  if (!path || path.shape !== PATH || path.id === source.id || !path.path || path.path.nodes.length < 2) return { error: 'Choose a different drawn path with at least two points.' };
  if (tr.chainOf(source).some((g) => g.liveTrail) || source.liveTrail) return { error: 'Detach the linked trail before editing its animation.' };
  if (seconds === '' || !Number.isFinite(Number(seconds)) || Number(seconds) < 0.2 || Number(seconds) > 6000) return { error: 'Duration must be between 0.2 and 6000 seconds.' };
  if (steps === '' || !Number.isInteger(Number(steps)) || Number(steps) < 2 || Number(steps) > MAX_KEYS) return { error: `Choose between 2 and ${MAX_KEYS} keys.` };
  seconds = Number(seconds); steps = Number(steps);
  if (seconds / steps < MIN_KEY_GAP + 0.001) return { error: 'Give the movement more time or use fewer keys; keys must be at least 0.1 seconds apart.' };
  const inv = invAffine(tr.aroundOf(source, -Infinity));
  if (!inv) return { error: 'The source group is squashed flat; give it a nonzero scale first.' };
  const closed = path.path.closed && path.path.nodes.length > 2;
  let points;
  try {
    points = localPoints({ ...path, count: closed ? steps : steps + 1, path: { ...path.path, mode: 'line' } });
  } catch { return { error: 'This path could not be sampled.' }; }
  if (closed) points = [...points, points[0]];
  if (points.length < steps + 1) return { error: 'This path has too few distinct points.' };
  const mat = flipZ(mulAffine(tr.aroundOf(path, -Infinity), viewMatrix(path)));
  const world = points.map((p) => applyMatrix(mat, p));
  const origin = world[0];
  const zero = applyMatrix(inv, [0, 0, 0]);
  const keys = world.slice(1, steps + 1).map((p, i) => {
    const d = [p[0] - origin[0], p[1] - origin[1], -(p[2] - origin[2])];
    const v = applyMatrix(inv, d).map((x, k) => x - zero[k]);
    const pos = [source.pos[0] + v[0], source.pos[1] + v[1], source.pos[2] - v[2]].map(rounded);
    return { t: rounded(seconds * (i + 1) / steps), pos, rot: source.rot.slice(), scale: source.scale.slice(), ease: 'linear' };
  });
  if (keys.some((k) => k.pos.some((v) => !Number.isFinite(v) || Math.abs(v) > 500))) return { error: 'That movement goes outside the 500-block position limit.' };
  if (keys.every((k) => k.pos.every((v, i) => Math.abs(v - source.pos[i]) < 0.001))) return { error: 'This path has no length. Draw a longer path first.' };
  return { objects: objects.map((o) => o.id === sourceId ? { ...o, keys } : o), count: keys.length };
}
