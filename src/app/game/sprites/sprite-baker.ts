import type { Season } from '../../core/atmosphere/atmosphere.model';
import { hex, pack } from '../engine/color';
import { PixelImage } from '../engine/pixel-image';
import { hash2 } from '../engine/random';
import { SeasonTokens, resolveColor } from './palettes';
import type { Palette, PaletteEntry, PixelSpriteDef } from './sprite.model';

/** Splits a frame string into rows, ignoring blank lines and surrounding indentation. */
export function parseRows(frame: string): string[] {
  return frame
    .split('\n')
    .map((row) => row.trim())
    .filter((row) => row.length > 0);
}

interface ResolvedEntry {
  color: number;
  glow: boolean;
}

function resolveEntry(entry: PaletteEntry | undefined, tokens: SeasonTokens): ResolvedEntry | null {
  if (entry === undefined || entry === null) return null;
  if (typeof entry === 'string') return { color: pack(hex(resolveColor(entry, tokens))), glow: false };
  return { color: pack(hex(resolveColor(entry.color, tokens))), glow: !!entry.glow };
}

/** Turns a hand-authored pixel map into images, one per animation frame. */
export function bakePixelSprite(def: PixelSpriteDef, season: Season, tokens: SeasonTokens): PixelImage[] {
  const variant = def.seasonal?.[season];
  const palette: Palette = { ...def.palette, ...(variant?.palette ?? {}) };
  const frames = variant?.frames ?? def.frames;
  const lookup = new Map<string, ResolvedEntry | null>();
  for (const [char, entry] of Object.entries(palette)) lookup.set(char, resolveEntry(entry, tokens));

  return frames.map((frame, index) => {
    const rows = parseRows(frame);
    const w = Math.max(...rows.map((r) => r.length));
    if (isDevMode() && rows.some((r) => r.length !== w)) {
      console.warn(`[sprites] "${def.id}" frame ${index} has rows of different widths.`);
    }
    const img = new PixelImage(w, rows.length);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const char = row[x];
        if (char === '.' || char === ' ') continue;
        const entry = lookup.get(char);
        if (entry === undefined && isDevMode()) {
          console.warn(`[sprites] "${def.id}" uses "${char}" which is not in its palette.`);
        }
        if (entry) img.set(x, y, entry.color, entry.glow);
      }
    });
    return img;
  });
}

/**
 * Paints snow on every upward-facing surface (roof tops, branches, fences...).
 * A pixel gets snow when the pixel above it is empty; flat runs get a thicker layer.
 */
export function applySnow(img: PixelImage, tokens: SeasonTokens, seed = 1, above = Infinity): void {
  const light = pack(hex(tokens.snow1));
  const shade = pack(hex(tokens.snow0));
  const tops: [number, number][] = [];
  for (let x = 0; x < img.w; x++) {
    for (let y = 0; y < Math.min(img.h, above); y++) {
      if (img.opaque(x, y) && !img.opaque(x, y - 1) && !img.isGlow(x, y)) tops.push([x, y]);
    }
  }
  for (const [x, y] of tops) {
    const flat = (img.opaque(x - 1, y) && !img.opaque(x - 1, y - 1)) || (img.opaque(x + 1, y) && !img.opaque(x + 1, y - 1));
    if (!flat && hash2(x, y, seed) < 0.5) continue;
    img.set(x, y, light);
    if (flat && img.opaque(x, y + 1) && !img.isGlow(x, y + 1) && hash2(x, y + 7, seed) < 0.75) {
      img.set(x, y + 1, shade);
    }
  }
}

/** A 1px outline around the opaque pixels (used to highlight hovered objects). */
export function outline(img: PixelImage, color: string): PixelImage {
  const out = new PixelImage(img.w + 2, img.h + 2);
  const c = pack(hex(color));
  for (let y = -1; y <= img.h; y++) {
    for (let x = -1; x <= img.w; x++) {
      if (img.opaque(x, y)) continue;
      if (img.opaque(x - 1, y) || img.opaque(x + 1, y) || img.opaque(x, y - 1) || img.opaque(x, y + 1)) {
        out.set(x + 1, y + 1, c);
      }
    }
  }
  return out;
}

function isDevMode(): boolean {
  return typeof ngDevMode === 'undefined' || !!ngDevMode;
}

declare const ngDevMode: unknown;
