/**
 * The "almanac": which combinations of time, season and weather exist and how likely each one is.
 * Pure functions only, so the rules are trivial to unit-test and tweak.
 */

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'blizzard' | 'fog' | 'windy';

export interface Atmosphere {
  time: TimeOfDay;
  season: Season;
  weather: Weather;
}

export const TIMES: readonly TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];
export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];
export const WEATHERS: readonly Weather[] = ['clear', 'cloudy', 'rain', 'storm', 'snow', 'blizzard', 'fog', 'windy'];

/** Relative chance of each time of day. Daytime is a bit more common so the world is usually well lit. */
const TIME_WEIGHTS: Record<TimeOfDay, number> = { dawn: 2, day: 4, dusk: 2, night: 3 };

/** Relative chance of each weather per season. A weight of 0 means "never happens". */
const WEATHER_WEIGHTS: Record<Season, Record<Weather, number>> = {
  spring: { clear: 3, cloudy: 2, rain: 3, storm: 1, snow: 0, blizzard: 0, fog: 1, windy: 3 },
  summer: { clear: 4, cloudy: 2, rain: 2, storm: 2, snow: 0, blizzard: 0, fog: 1, windy: 1 },
  autumn: { clear: 2, cloudy: 2, rain: 3, storm: 1, snow: 0, blizzard: 0, fog: 2, windy: 4 },
  winter: { clear: 2, cloudy: 2, rain: 0, storm: 0, snow: 5, blizzard: 2, fog: 2, windy: 1 }
};

export function isWeatherPossible(weather: Weather, season: Season): boolean {
  return WEATHER_WEIGHTS[season][weather] > 0;
}

export function possibleWeathers(season: Season): Weather[] {
  return WEATHERS.filter((weather) => isWeatherPossible(weather, season));
}

/** Keeps a manual choice coherent: if the weather is impossible in the new season, pick the likeliest one. */
export function coerceWeather(weather: Weather, season: Season): Weather {
  if (isWeatherPossible(weather, season)) return weather;
  const weights = WEATHER_WEIGHTS[season];
  return possibleWeathers(season).sort((a, b) => weights[b] - weights[a])[0];
}

export function atmosphereKey(a: Atmosphere): string {
  return `${a.season}/${a.time}/${a.weather}`;
}

export function isAtmosphere(value: unknown): value is Atmosphere {
  if (!value || typeof value !== 'object') return false;
  const a = value as Partial<Atmosphere>;
  return (
    TIMES.includes(a.time as TimeOfDay) &&
    SEASONS.includes(a.season as Season) &&
    WEATHERS.includes(a.weather as Weather) &&
    isWeatherPossible(a.weather as Weather, a.season as Season)
  );
}

function weighted<T extends string>(weights: Record<T, number>, random: () => number): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = random() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll < 0) return value;
  }
  return entries[entries.length - 1][0];
}

/**
 * Rolls a fresh, always-coherent atmosphere. When `avoid` is given the roll is retried until it
 * differs, so a returning visitor never sees the exact same world twice in a row.
 */
export function rollAtmosphere(random: () => number = Math.random, avoid?: Atmosphere | null): Atmosphere {
  for (let attempt = 0; attempt < 12; attempt++) {
    const season = SEASONS[Math.floor(random() * SEASONS.length)];
    const candidate: Atmosphere = {
      season,
      time: weighted(TIME_WEIGHTS, random),
      weather: weighted(WEATHER_WEIGHTS[season], random)
    };
    if (!avoid || atmosphereKey(candidate) !== atmosphereKey(avoid)) return candidate;
  }
  return { season: 'spring', time: 'day', weather: 'clear' };
}
