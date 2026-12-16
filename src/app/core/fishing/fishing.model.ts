import { Atmosphere, Season, TimeOfDay, Weather } from '../atmosphere/atmosphere.model';

/**
 * What can be caught at the fishing bridge: 12 fish (three per season, some only at night or in a
 * given weather), three dev "finds" and one legend. Pure data and functions, easy to test and tweak.
 */

export type CatchKind = 'fish' | 'junk' | 'legend';
/** How hard it fights: the reeling zone narrows and the pulls get stronger as it goes up. */
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legend' | 'junk';

export type CatchId =
  | 'lambari'
  | 'tilapia'
  | 'piau'
  | 'pacu'
  | 'tucunare'
  | 'dourado'
  | 'carpa'
  | 'traira'
  | 'bagre'
  | 'truta'
  | 'jundia'
  | 'pintado'
  | 'boot'
  | 'keyboard'
  | 'duck'
  | 'river-king';

export interface CatchDef {
  id: CatchId;
  kind: CatchKind;
  rarity: Rarity;
  /** Sprite id (group `fish`). */
  sprite: string;
  /** Seasons it bites in (all four when missing). */
  seasons?: readonly Season[];
  /** Times of day it bites in (any time when missing). */
  times?: readonly TimeOfDay[];
  /** Weathers it bites in (any weather when missing). */
  weathers?: readonly Weather[];
}

const DAYTIME: readonly TimeOfDay[] = ['dawn', 'day', 'dusk'];

export const CATCHES: readonly CatchDef[] = [
  { id: 'lambari', kind: 'fish', rarity: 'common', sprite: 'fish.lambari', seasons: ['spring', 'summer'] },
  { id: 'tilapia', kind: 'fish', rarity: 'common', sprite: 'fish.tilapia', seasons: ['spring'], times: DAYTIME },
  { id: 'piau', kind: 'fish', rarity: 'uncommon', sprite: 'fish.piau', seasons: ['spring'], weathers: ['rain', 'storm'] },
  { id: 'pacu', kind: 'fish', rarity: 'common', sprite: 'fish.pacu', seasons: ['summer'] },
  { id: 'tucunare', kind: 'fish', rarity: 'uncommon', sprite: 'fish.tucunare', seasons: ['summer'], times: DAYTIME },
  { id: 'dourado', kind: 'fish', rarity: 'rare', sprite: 'fish.dourado', seasons: ['summer'], weathers: ['clear'] },
  { id: 'carpa', kind: 'fish', rarity: 'common', sprite: 'fish.carpa', seasons: ['autumn'] },
  { id: 'traira', kind: 'fish', rarity: 'uncommon', sprite: 'fish.traira', seasons: ['autumn'], times: ['dusk', 'night'] },
  { id: 'bagre', kind: 'fish', rarity: 'common', sprite: 'fish.bagre', seasons: ['autumn', 'winter'], times: ['night'] },
  { id: 'truta', kind: 'fish', rarity: 'common', sprite: 'fish.truta', seasons: ['winter'] },
  { id: 'jundia', kind: 'fish', rarity: 'uncommon', sprite: 'fish.jundia', seasons: ['winter'], times: ['dusk', 'night'] },
  { id: 'pintado', kind: 'fish', rarity: 'rare', sprite: 'fish.pintado', seasons: ['winter'], weathers: ['snow', 'blizzard'] },
  { id: 'boot', kind: 'junk', rarity: 'junk', sprite: 'fish.boot' },
  { id: 'keyboard', kind: 'junk', rarity: 'junk', sprite: 'fish.keyboard' },
  { id: 'duck', kind: 'junk', rarity: 'junk', sprite: 'fish.duck' },
  { id: 'river-king', kind: 'legend', rarity: 'legend', sprite: 'fish.river-king', times: ['night'] }
];

export const CATCH_COUNT = CATCHES.length;

/** Relative chance of each rarity among the catches that can bite right now. */
const WEIGHT: Record<Rarity, number> = { common: 10, uncommon: 5, rare: 2.5, junk: 1.2, legend: 0.6 };

/** How hard each rarity fights: 0 (a boot) .. 1 (the legend). */
export const DIFFICULTY: Record<Rarity, number> = { junk: 0.05, common: 0.3, uncommon: 0.5, rare: 0.72, legend: 0.95 };

/** Can this catch bite in this atmosphere? */
export function canBite(def: CatchDef, a: Atmosphere): boolean {
  return (
    (!def.seasons || def.seasons.includes(a.season)) &&
    (!def.times || def.times.includes(a.time)) &&
    (!def.weathers || def.weathers.includes(a.weather))
  );
}

/** The catches that can bite right now. */
export function biting(a: Atmosphere): CatchDef[] {
  return CATCHES.filter((def) => canBite(def, a));
}

/**
 * Picks what bites, weighted by rarity. Storms stir the legend up. `roll` is a number in [0, 1)
 * (`Math.random()` in the game, fixed in tests).
 */
export function pickCatch(a: Atmosphere, roll: number): CatchDef {
  const pool = biting(a);
  const weight = (def: CatchDef) => WEIGHT[def.rarity] * (def.rarity === 'legend' && a.weather === 'storm' ? 2.5 : 1);
  const total = pool.reduce((sum, def) => sum + weight(def), 0);
  let left = roll * total;
  for (const def of pool) {
    left -= weight(def);
    if (left < 0) return def;
  }
  return pool[pool.length - 1];
}

export function catchDef(id: CatchId): CatchDef {
  return CATCHES.find((def) => def.id === id)!;
}
