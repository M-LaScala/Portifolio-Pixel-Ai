import type { Season, TimeOfDay, Weather } from './atmosphere.model';

/** Icon sprite (see icons.sprites.ts) that represents each season, time of day and weather. */
export const SEASON_ICON: Record<Season, string> = {
  spring: 'flower',
  summer: 'sun',
  autumn: 'leaf',
  winter: 'snow'
};

export const TIME_ICON: Record<TimeOfDay, string> = {
  dawn: 'dawn',
  day: 'sun',
  dusk: 'dusk',
  night: 'moon'
};

export const WEATHER_ICON: Record<Weather, string> = {
  clear: 'clear',
  cloudy: 'cloud',
  rain: 'rain',
  storm: 'storm',
  snow: 'snow',
  blizzard: 'blizzard',
  fog: 'fog',
  windy: 'wind'
};
