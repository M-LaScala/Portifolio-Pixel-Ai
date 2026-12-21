import type { Atmosphere, Season, TimeOfDay, Weather } from '../../core/atmosphere/atmosphere.model';
import { RGB, desaturate, hex, mix, scale } from '../engine/color';
import { clamp, lerp } from '../engine/random';
import { SEASON_TOKENS } from '../sprites/palettes';

/**
 * Every visual knob of the scene, derived from the atmosphere. The engine blends between two moods
 * when the time, season or weather changes, so transitions are smooth. Tweak the tables below to
 * change how a dawn or a storm looks.
 */
export interface Mood {
  skyTop: RGB;
  skyMid: RGB;
  skyLow: RGB;
  /** Colour the whole world is multiplied by (white = untouched). */
  ambient: RGB;
  /** 0 = broad daylight … 1 = deep night. Drives lamps, glows and fireflies. */
  darkness: number;
  haze: RGB;
  hazeStrength: number;
  /** Sun / moon position in the sky box (0..1) and visibility. */
  bodyX: number;
  bodyY: number;
  sun: number;
  moon: number;
  stars: number;
  cloudCover: number;
  cloudTint: RGB;
  cloudShade: RGB;
  rain: number;
  snow: number;
  /** Signed: positive blows to the right. */
  wind: number;
  fog: number;
  storm: number;
  leaves: number;
  petals: number;
  fireflies: number;
  butterflies: number;
  water: RGB;
  frozen: number;
}

interface TimeBase {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  ambient: string;
  darkness: number;
  bodyX: number;
  bodyY: number;
  sun: number;
  moon: number;
  stars: number;
  cloud: string;
  cloudShade: string;
}

const TIME_BASE: Record<TimeOfDay, TimeBase> = {
  dawn: {
    skyTop: '#33396e', skyMid: '#b56f8c', skyLow: '#f7c27e', ambient: '#f0c4b4', darkness: 0.3,
    bodyX: 0.2, bodyY: 0.78, sun: 1, moon: 0, stars: 0.2, cloud: '#f6c6b0', cloudShade: '#a8708a'
  },
  day: {
    skyTop: '#3b7fd4', skyMid: '#74b2ec', skyLow: '#cde8f7', ambient: '#ffffff', darkness: 0,
    bodyX: 0.72, bodyY: 0.2, sun: 1, moon: 0, stars: 0, cloud: '#ffffff', cloudShade: '#b9cce4'
  },
  dusk: {
    skyTop: '#272656', skyMid: '#91436a', skyLow: '#f28f4e', ambient: '#e0a08c', darkness: 0.45,
    bodyX: 0.8, bodyY: 0.8, sun: 1, moon: 0, stars: 0.35, cloud: '#f4a07a', cloudShade: '#6e3a62'
  },
  night: {
    skyTop: '#060918', skyMid: '#111836', skyLow: '#273358', ambient: '#4c5890', darkness: 1,
    bodyX: 0.2, bodyY: 0.13, sun: 0, moon: 1, stars: 1, cloud: '#3a4468', cloudShade: '#1e2440'
  }
};

interface WeatherMod {
  /** How much the sky loses its colour toward a flat overcast grey. */
  overcast: number;
  grey: string;
  light: number;
  cloudCover: number;
  rain: number;
  snow: number;
  wind: number;
  fog: number;
  storm: number;
  haze: number;
}

const WEATHER_MOD: Record<Weather, WeatherMod> = {
  clear: { overcast: 0, grey: '#9aa6b8', light: 1, cloudCover: 0.18, rain: 0, snow: 0, wind: 0.12, fog: 0, storm: 0, haze: 0.22 },
  cloudy: { overcast: 0.45, grey: '#9aa6b8', light: 0.9, cloudCover: 0.7, rain: 0, snow: 0, wind: 0.2, fog: 0, storm: 0, haze: 0.3 },
  windy: { overcast: 0.15, grey: '#9aa6b8', light: 0.97, cloudCover: 0.45, rain: 0, snow: 0, wind: 1, fog: 0, storm: 0, haze: 0.24 },
  rain: { overcast: 0.65, grey: '#76808f', light: 0.74, cloudCover: 0.95, rain: 0.7, snow: 0, wind: 0.3, fog: 0.15, storm: 0, haze: 0.42 },
  storm: { overcast: 0.8, grey: '#4e5464', light: 0.56, cloudCover: 1, rain: 1, snow: 0, wind: 0.8, fog: 0.1, storm: 1, haze: 0.48 },
  blizzard: { overcast: 0.75, grey: '#c8d0dc', light: 0.8, cloudCover: 1, rain: 0, snow: 1.7, wind: 1, fog: 0.5, storm: 0, haze: 0.75 },
  snow: { overcast: 0.55, grey: '#b4bfcc', light: 0.88, cloudCover: 0.85, rain: 0, snow: 0.85, wind: 0.18, fog: 0.2, storm: 0, haze: 0.45 },
  fog: { overcast: 0.6, grey: '#aeb5bd', light: 0.86, cloudCover: 0.4, rain: 0, snow: 0, wind: 0.05, fog: 1, storm: 0, haze: 0.62 }
};

const SEASON_TINT: Record<Season, { ambient: string; amount: number }> = {
  spring: { ambient: '#fff4f6', amount: 0.4 },
  summer: { ambient: '#fff3d6', amount: 0.35 },
  autumn: { ambient: '#ffd8b0', amount: 0.3 },
  winter: { ambient: '#dce8ff', amount: 0.5 }
};

export function moodFor({ time, season, weather }: Atmosphere): Mood {
  const base = TIME_BASE[time];
  const w = WEATHER_MOD[weather];
  const night = time === 'night';
  const grey = night ? scale(hex(w.grey), 0.28) : time === 'day' ? hex(w.grey) : scale(hex(w.grey), 0.72);
  const sky = (c: string) => mix(desaturate(hex(c), w.overcast * 0.6), grey, w.overcast * 0.8);

  const seasonTint = SEASON_TINT[season];
  let ambient = mix(hex(base.ambient), multiplyTint(hex(base.ambient), hex(seasonTint.ambient)), seasonTint.amount);
  ambient = scale(ambient, w.light);

  const warm = season === 'spring' || season === 'summer';
  const tokens = SEASON_TOKENS[season];
  const skyLow = sky(base.skyLow);

  return {
    skyTop: sky(base.skyTop),
    skyMid: sky(base.skyMid),
    skyLow,
    ambient,
    darkness: clamp(base.darkness + (1 - w.light) * 0.5),
    haze: mix(skyLow, grey, w.overcast * 0.5),
    hazeStrength: w.haze,
    bodyX: base.bodyX,
    bodyY: base.bodyY,
    // Rain, snow, storms and fog hide the sun and the moon behind the clouds; a few clouds only dim them.
    sun: w.overcast >= 0.55 ? 0 : base.sun * (1 - w.overcast * 0.85),
    moon: w.overcast >= 0.55 ? 0 : base.moon * (1 - w.overcast * 0.8),
    stars: w.overcast >= 0.55 ? 0 : base.stars * (1 - Math.min(1, w.cloudCover * 1.1)),
    cloudCover: w.cloudCover,
    // Fair-weather clouds stay white; under a closed sky they turn to lead grey.
    cloudTint: mix(hex(base.cloud), grey, Math.min(1, w.overcast * 1.2)),
    cloudShade: mix(hex(base.cloudShade), scale(grey, 0.7), Math.min(1, w.overcast * 1.2)),
    rain: w.rain,
    snow: w.snow,
    wind: w.wind,
    fog: w.fog,
    storm: w.storm,
    leaves: season === 'autumn' ? 0.35 + w.wind * 0.65 : season === 'summer' ? w.wind * 0.25 : 0,
    petals: season === 'spring' && w.rain === 0 ? 0.3 + w.wind * 0.6 : 0,
    fireflies: warm && (time === 'night' || time === 'dusk') && w.rain === 0 && w.fog < 1 ? 1 : 0,
    butterflies: warm && (time === 'day' || time === 'dawn') && w.rain === 0 && w.fog === 0 ? 1 : 0,
    water: mix(hex(tokens.water1), skyLow, 0.35),
    frozen: season === 'winter' ? 1 : 0
  };
}

function multiplyTint(a: RGB, b: RGB): RGB {
  return [(a[0] * b[0]) / 255, (a[1] * b[1]) / 255, (a[2] * b[2]) / 255];
}

export function lerpMood(a: Mood, b: Mood, t: number): Mood {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const out = {} as Record<keyof Mood, unknown>;
  for (const key of Object.keys(b) as (keyof Mood)[]) {
    const va = a[key];
    const vb = b[key];
    out[key] = Array.isArray(va) ? mix(va as RGB, vb as RGB, t) : lerp(va as number, vb as number, t);
  }
  return out as unknown as Mood;
}
