import { Atmosphere, SEASONS, TIMES, possibleWeathers } from '../atmosphere/atmosphere.model';
import { CATCHES, biting, canBite, pickCatch } from './fishing.model';

/** Every atmosphere the almanac can produce. */
const ALL: Atmosphere[] = SEASONS.flatMap((season) =>
  TIMES.flatMap((time) => possibleWeathers(season).map((weather) => ({ season, time, weather })))
);

describe('fishing catalog', () => {
  it('has 16 catches with unique ids', () => {
    expect(CATCHES.length).toBe(16);
    expect(new Set(CATCHES.map((c) => c.id)).size).toBe(16);
  });

  it('can catch every entry in some possible atmosphere', () => {
    for (const def of CATCHES) {
      expect(ALL.some((a) => canBite(def, a)), def.id).toBe(true);
    }
  });

  it('always has something biting', () => {
    for (const a of ALL) expect(biting(a).length).toBeGreaterThan(0);
  });

  it('gives each season three fish of its own', () => {
    for (const season of SEASONS) {
      const own = CATCHES.filter((c) => c.kind === 'fish' && c.seasons?.includes(season));
      expect(own.length, season).toBeGreaterThanOrEqual(3);
    }
  });

  it('only lets the River King bite at night', () => {
    const day: Atmosphere = { season: 'summer', time: 'day', weather: 'storm' };
    const night: Atmosphere = { season: 'summer', time: 'night', weather: 'storm' };
    expect(biting(day).some((c) => c.kind === 'legend')).toBe(false);
    expect(biting(night).some((c) => c.kind === 'legend')).toBe(true);
  });

  it('picks only from what can bite, across the whole roll range', () => {
    const a: Atmosphere = { season: 'winter', time: 'night', weather: 'blizzard' };
    const pool = new Set(biting(a).map((c) => c.id));
    for (let i = 0; i < 100; i++) expect(pool.has(pickCatch(a, i / 100).id)).toBe(true);
    expect(pool.has(pickCatch(a, 0.999999).id)).toBe(true);
  });
});
