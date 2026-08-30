export type TimeOfDay = 'day' | 'night';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherEvent = 'clear' | 'sun' | 'rain' | 'snow' | 'leaves';

export interface Atmosphere {
  time: TimeOfDay;
  season: Season;
  weather: WeatherEvent;
}

export const TIMES_OF_DAY: readonly TimeOfDay[] = ['day', 'night'];
export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];
export const WEATHER_EVENTS: readonly WeatherEvent[] = ['clear', 'sun', 'rain', 'snow', 'leaves'];

/** Relative likelihood of each weather event being chosen by the randomizer, once compatible. */
const WEATHER_WEIGHTS: Record<WeatherEvent, number> = {
  clear: 2,
  sun: 3,
  rain: 3,
  snow: 3,
  leaves: 3
};

/**
 * Keeps every generated or user-picked combination visually coherent:
 * sun only makes sense in daylight, snow only in winter, leaves fall outside of winter.
 */
export function isWeatherCompatible(weather: WeatherEvent, time: TimeOfDay, season: Season): boolean {
  switch (weather) {
    case 'sun':
      return time === 'day';
    case 'snow':
      return season === 'winter';
    case 'leaves':
      return season !== 'winter';
    case 'rain':
    case 'clear':
      return true;
  }
}

export function compatibleWeatherEvents(time: TimeOfDay, season: Season): WeatherEvent[] {
  return WEATHER_EVENTS.filter((weather) => isWeatherCompatible(weather, time, season));
}

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function pickWeightedWeather(options: readonly WeatherEvent[]): WeatherEvent {
  const pool: WeatherEvent[] = [];
  for (const option of options) {
    for (let i = 0; i < WEATHER_WEIGHTS[option]; i++) {
      pool.push(option);
    }
  }
  return pick(pool);
}

/** Generates a brand-new, always-coherent atmosphere combination. */
export function randomAtmosphere(): Atmosphere {
  const time = pick(TIMES_OF_DAY);
  const season = pick(SEASONS);
  const weather = pickWeightedWeather(compatibleWeatherEvents(time, season));
  return { time, season, weather };
}

export function isAtmosphere(value: unknown): value is Atmosphere {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<Atmosphere>;
  return (
    !!candidate.time &&
    !!candidate.season &&
    !!candidate.weather &&
    TIMES_OF_DAY.includes(candidate.time) &&
    SEASONS.includes(candidate.season) &&
    WEATHER_EVENTS.includes(candidate.weather)
  );
}
