/** Deterministic randomness and noise helpers. Seeds keep the world identical on every visit. */

export type Random = () => number;

/** Fast 32-bit seeded PRNG. Returns floats in [0, 1). */
export function mulberry32(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stateless hash of integer coordinates to [0, 1). */
export function hash2(x: number, y: number, seed = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((seed | 0) + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const range = (random: Random, min: number, max: number) => min + random() * (max - min);
export const pick = <T>(random: Random, list: readonly T[]): T => list[Math.floor(random() * list.length)];

const smooth = (t: number) => t * t * (3 - 2 * t);

/** 1D value noise that wraps every `period` units, so generated layers tile seamlessly. */
export function periodicNoise(x: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const t = smooth(x - xi);
  const a = hash2(((xi % period) + period) % period, 0, seed);
  const b = hash2((((xi + 1) % period) + period) % period, 0, seed);
  return a + (b - a) * t;
}

/** Fractal (multi-octave) periodic noise in [0, 1]. `scale` = base feature size in pixels. */
export function periodicFbm(x: number, width: number, scale: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  let freq = 1;
  for (let o = 0; o < octaves; o++) {
    const period = Math.max(1, Math.round((width / scale) * freq));
    sum += periodicNoise((x / width) * period, period, seed + o * 101) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

/** 4x4 ordered-dither (Bayer) thresholds in (0, 1). */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export function bayer(x: number, y: number): number {
  return BAYER[(y & 3) * 4 + (x & 3)];
}

export const clamp = (v: number, min = 0, max = 1) => (v < min ? min : v > max ? max : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
