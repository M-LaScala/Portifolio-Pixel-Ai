export type RGB = readonly [number, number, number];

const cache = new Map<string, RGB>();

/** Parses `#rgb` / `#rrggbb`. Unknown strings fall back to magenta so mistakes are obvious. */
export function hex(value: string): RGB {
  const cached = cache.get(value);
  if (cached) return cached;
  let h = value.trim().replace('#', '');
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h, 16);
  const rgb: RGB = Number.isNaN(n) || h.length !== 6 ? [255, 0, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  cache.set(value, rgb);
  return rgb;
}

export function css(rgb: RGB, alpha = 1): string {
  return alpha >= 1
    ? `rgb(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0})`
    : `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${alpha.toFixed(3)})`;
}

export function mix(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function scale(rgb: RGB, factor: number): RGB {
  return [Math.min(255, rgb[0] * factor), Math.min(255, rgb[1] * factor), Math.min(255, rgb[2] * factor)];
}

export function multiply(a: RGB, b: RGB): RGB {
  return [(a[0] * b[0]) / 255, (a[1] * b[1]) / 255, (a[2] * b[2]) / 255];
}

export function luminance(rgb: RGB): number {
  return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
}

/** Moves a colour toward grey of the same brightness (0 = untouched, 1 = fully grey). */
export function desaturate(rgb: RGB, amount: number): RGB {
  const l = luminance(rgb) * 255;
  return mix(rgb, [l, l, l], amount);
}

/** Packs RGBA into the little-endian Uint32 layout used by ImageData (0xAABBGGRR). */
export function pack(rgb: RGB, alpha = 255): number {
  return ((alpha & 255) << 24) | ((rgb[2] & 255) << 16) | ((rgb[1] & 255) << 8) | (rgb[0] & 255);
}

export function unpack(value: number): [number, number, number, number] {
  return [value & 255, (value >>> 8) & 255, (value >>> 16) & 255, (value >>> 24) & 255];
}
