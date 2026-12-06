// The game's own effects: what Bloxd calls "presets". A world's code can play
// them with api.playParticleEffect({ presetId, pos1, pos2 }): the firecrackers,
// the rings around a player who drank a potion, what is seen when a mob is fed.
//
// The studio does not know what they look like (that is in the game and
// nowhere else): it marks the box one plays in, and the exported code plays it
// there when the block is clicked.
//
// In a scene such an effect is a single particle with a field `preset`; its
// `scale` is the size of the box in blocks. Pure module (no DOM).

/** Every `presetId` of the Bloxd Code API (docs: Particles), in the order of the docs. */
export const PRESET_IDS = [
  'brainRot', 'stomp', 'fertiliser', 'bonemeal', 'mobTameSuccess', 'mobTameFailure', 'mobCatch', 'spawnCaughtMob', 'mobFeedDefault',
  'mobFeedSuperliked', 'mobFeedLike', 'mobFeedNeutral', 'mobFeedDisliked', 'mobDeath', 'mobDeathSoul', 'boardShopSuccess', 'mobSpawnerBlockFail',
  'mobSpawnerBlockPassive', 'mobSpawnerBlockNeutral', 'mobSpawnerBlockHostile', 'mobSpawnOrb', 'aura', 'yellowFirecrackerSmall',
  'yellowFirecrackerLarge', 'whiteFirecrackerSmall', 'whiteFirecrackerLarge', 'redFirecrackerSmall', 'redFirecrackerLarge', 'purpleFirecrackerSmall',
  'purpleFirecrackerLarge', 'pinkFirecrackerSmall', 'pinkFirecrackerLarge', 'orangeFirecrackerSmall', 'orangeFirecrackerLarge',
  'magentaFirecrackerSmall', 'magentaFirecrackerLarge', 'limeFirecrackerSmall', 'limeFirecrackerLarge', 'lightGrayFirecrackerSmall',
  'lightGrayFirecrackerLarge', 'lightBlueFirecrackerSmall', 'lightBlueFirecrackerLarge', 'greenFirecrackerSmall', 'greenFirecrackerLarge',
  'grayFirecrackerSmall', 'grayFirecrackerLarge', 'cyanFirecrackerSmall', 'cyanFirecrackerLarge', 'brownFirecrackerSmall', 'brownFirecrackerLarge',
  'blueFirecrackerSmall', 'blueFirecrackerLarge', 'blackFirecrackerSmall', 'blackFirecrackerLarge', 'defaultFirecrackerSmall',
  'defaultFirecrackerLarge', 'mango', 'speedInner', 'speedOuter', 'damageReductionInner', 'damageReductionOuter', 'damageInner', 'damageOuter',
  'invisibleInner', 'invisibleOuter', 'jumpBoostInner', 'jumpBoostOuter', 'knockbackInner', 'knockbackOuter', 'poisonedInner', 'poisonedOuter',
  'slownessInner', 'slownessOuter', 'weaknessInner', 'weaknessOuter', 'cleansedInner', 'cleansedOuter', 'instantDamageInner', 'instantDamageOuter',
  'healthRegenInner', 'healthRegenOuter', 'healingPulseInner', 'healingPulseOuter', 'instantHealthInner', 'instantHealthOuter', 'hasteInner',
  'hasteOuter', 'shieldInner', 'shieldOuter', 'doubleJumpInner', 'doubleJumpOuter', 'heatResistanceInner', 'heatResistanceOuter', 'thiefInner',
  'thiefOuter', 'xRayVisionInner', 'xRayVisionOuter', 'miningYieldInner', 'miningYieldOuter', 'brainRotInner', 'brainRotOuter', 'auraInner',
  'auraOuter', 'wallClimbingInner', 'wallClimbingOuter', 'airWalkInner', 'airWalkOuter', 'pickpocketerInner', 'pickpocketerOuter', 'lifestealInner',
  'lifestealOuter', 'bouncinessInner', 'bouncinessOuter', 'blindnessInner', 'blindnessOuter', 'poopyInner', 'poopyOuter', 'glowingInner',
  'glowingOuter', 'nightVisionInner', 'nightVisionOuter',
];
const KNOWN = new Set(PRESET_IDS);
export const isPreset = (id) => typeof id === 'string' && KNOWN.has(id);

/** The effect a new "game effect" starts with. */
export const FIRST_PRESET = 'yellowFirecrackerLarge';

const words = (id) => id.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** What an effect is called on the page: "yellowFirecrackerLarge" is "Yellow firecracker, large". */
export function presetName(id) {
  const text = words(id).replace(/^x ray/, 'x-ray').replace(/\bgray\b/, 'grey');
  const tail = /^(.*) (small|large|inner|outer)$/.exec(text);
  return capital(tail ? `${tail[1]}, ${tail[2]}` : text);
}

/** The effects in the groups the page lists them in: [{ name, about, ids }]. Every effect is in exactly one. */
export const PRESET_GROUPS = [
  { name: 'Firecrackers', about: 'A small and a large one in every colour.', ids: PRESET_IDS.filter((id) => /Firecracker/.test(id)) },
  {
    name: 'Potions and powers',
    about: 'What is seen around a player with an effect. Each comes as an inner and an outer part.',
    ids: PRESET_IDS.filter((id) => /(Inner|Outer)$/.test(id)),
  },
  { name: 'Mobs', about: 'Taming, feeding, catching, spawners.', ids: PRESET_IDS.filter((id) => /^mob|Mob$/.test(id)) },
];
PRESET_GROUPS.push({
  name: 'Others', about: '',
  ids: PRESET_IDS.filter((id) => !PRESET_GROUPS.some((group) => group.ids.includes(id))),
});

const DYES = {
  yellow: '#ffd83d', white: '#f4f4f4', red: '#e0413a', purple: '#9a4fd0', pink: '#f490b8', orange: '#f58a2a', magenta: '#d65ad0',
  lime: '#8fd834', lightGray: '#b4b4b4', lightBlue: '#6cc3f2', green: '#5c9a2c', gray: '#6e6e6e', cyan: '#2aa5b0', brown: '#8a5a33',
  blue: '#4160d8', black: '#3a3a44', default: '#ffd24a',
};

/** A colour for the mark of an effect in the 3D view: a firecracker in its own, the others by their group. */
export function presetColor(id) {
  const cracker = /^([a-zA-Z]+?)Firecracker/.exec(id);
  if (cracker && DYES[cracker[1]]) return DYES[cracker[1]];
  if (/(Inner|Outer)$/.test(id)) return '#b98cff';
  if (/^mob|Mob$/.test(id)) return '#7be37b';
  return '#ffd24a';
}

/** The smallest and the largest a side of the box of an effect can be, in blocks. */
export const BOX_MIN = 0.1;
export const BOX_MAX = 20;

/** The size of the box an effect plays in, from the `scale` of its object: three numbers, never nothing. */
export const boxOf = (obj) => obj.scale.map((v) => Math.min(BOX_MAX, Math.max(BOX_MIN, Math.abs(v))));

/**
 * The dots that mark the box in the 3D view, for a box of size 1 around the
 * middle: the middle itself first, then the corners and the middles of the
 * edges.
 */
export const BOX_DOTS = (() => {
  const dots = [[0, 0, 0]];
  for (const x of [-0.5, 0, 0.5]) {
    for (const y of [-0.5, 0, 0.5]) {
      for (const z of [-0.5, 0, 0.5]) if ([x, y, z].filter((v) => v === 0).length <= 1) dots.push([x, y, z]);
    }
  }
  return dots;
})();
