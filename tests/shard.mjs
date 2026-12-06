// The tests that go through the whole library shape by shape take most of the time. `npm test`
// (tools/test.mjs) starts a run for every processor, and each of those tests takes its part of the
// library in each run: with four processors, every fourth shape. A run that is started by hand
// ("node --test tests/*.test.mjs") looks at everything, in one go.
//
// BPS_SHARD says which part a run has: "2/4" is the third of four.
const [index, count] = (process.env.BPS_SHARD || '0/1').split('/').map(Number);
if (!(Number.isInteger(index) && Number.isInteger(count) && count >= 1 && index >= 0 && index < count)) {
  throw new Error(`BPS_SHARD is "${process.env.BPS_SHARD}": it has to look like "0/4"`);
}

export const SHARD = { index, count };

/** The part of a list that this run looks at: one of every `count`, so that every run has some of every kind. */
export const shard = (list) => (count > 1 ? list.filter((_, i) => i % count === index) : list);

/** These tests take their part of the library in every run (see `shard`): by their names, as the tests have them. */
export const SHARED_OUT = [
  'there are 53190 shapes, each made of dozens of particles, in 32 tabs',
  'every shape gives the requested number of distinct, finite points',
  'shape sliders stay valid across their whole range',
  'letters, words and pictures have no clumps of particles',
  'every texture and every shape exports correctly',
  'every shape gives the points it gave: the fingerprint of every heading is what it was',
  'shape studio: every shape of the library is what it was, in objects and in files from before',
];

/**
 * Slow tests that cannot be cut into parts. One run has each of them: not the
 * first one, which has all the quick tests, when there is another.
 */
export const HANDED_ON = [
  'families: loot and gear, each kind as flat pictures and in 3D, and no two alike',
  'families: monsters, robots, items and the others are dealt out so that no two are alike',
  'the search box finds shapes by name, sign and other words',
  'the README and docs/shapes.md list every shape',
  'the search finds what looking at every shape finds, in the same order',
  'code: with the language set to TypeScript, what comes out is strict TypeScript',
];
