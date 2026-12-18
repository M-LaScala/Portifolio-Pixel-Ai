import type { Season } from '../../../core/atmosphere/atmosphere.model';
import { type RGB, hex, mix } from '../../engine/color';
import { PixelImage } from '../../engine/pixel-image';
import { hash2, mulberry32 } from '../../engine/random';
import type { SeasonTokens } from '../palettes';
import { TREE_ART } from './tree-art';

/**
 * Procedural foliage. Canopies are unions of noisy "clumps", each shaded like a small sphere lit
 * from the upper-left, then quantised to a 4-tone ramp with a 2x2 leaf texture — the classic
 * chunky look of hand-made pixel trees, but recoloured automatically for every season.
 */

export type LeafSet = 'leaf' | 'leafB' | 'leafC';

interface Clump {
  x: number;
  y: number;
  r: number;
}

const LIGHT_X = -0.55;
const LIGHT_Y = -0.83;

export function ramp(tokens: SeasonTokens, set: LeafSet | 'pine' | 'grass' | 'stone' | 'hill' | 'dirt'): string[] {
  const t = tokens as unknown as Record<string, string>;
  return [t[`${set}0`], t[`${set}1`], t[`${set}2`], t[`${set}3`]];
}

function toneOf(v: number): number {
  return v < 0.28 ? 0 : v < 0.52 ? 1 : v < 0.78 ? 2 : 3;
}

/** Shades a union of clumps into `img` with the given 4-colour ramp. */
function paintClumps(
  img: PixelImage,
  clumps: Clump[],
  colors: string[],
  seed: number,
  opts: { centerY: number; spanY: number; holes?: number; speckle?: { chance: number; color: string } }
): void {
  for (let y = 0; y < img.h; y++) {
    for (let x = 0; x < img.w; x++) {
      let best = 0;
      let bestClump: Clump | null = null;
      let bestD = 1;
      let bestIndex = 0;
      clumps.forEach((c, index) => {
        const dx = x + 0.5 - c.x;
        const dy = y + 0.5 - c.y;
        const angle = Math.atan2(dy, dx);
        const edge = c.r * (0.84 + 0.24 * hash2(Math.round(angle * 4), index, seed));
        const d = Math.hypot(dx, dy) / edge;
        if (d < 1 && 1 - d > best) {
          best = 1 - d;
          bestClump = c;
          bestD = d;
          bestIndex = index;
        }
      });
      if (!bestClump) continue;
      const c = bestClump as Clump;
      if (opts.holes && bestD > 0.45 && hash2(x, y, seed + 5) < opts.holes) continue;

      const nx = (x + 0.5 - c.x) / c.r;
      const ny = (y + 0.5 - c.y) / c.r;
      let v = 0.5 + 0.55 * (nx * LIGHT_X + ny * LIGHT_Y);
      v += (opts.centerY - y) / (opts.spanY * 4);
      if (bestD > 0.8 && ny > 0.1) v -= 0.22;
      v += (hash2(x >> 1, y >> 1, seed + 3 + bestIndex) - 0.5) * 0.3;
      let tone = toneOf(v);
      if (tone === 3 && hash2(x, y, seed + 9) < 0.45) tone = 2;

      if (opts.speckle && tone >= 1 && hash2(x, y, seed + 11) < opts.speckle.chance) {
        img.set(x, y, opts.speckle.color);
      } else {
        img.set(x, y, colors[tone]);
      }
    }
  }
}

function bareBranches(img: PixelImage, x: number, y: number, size: number, tokens: SeasonTokens, seed: number): void {
  const random = mulberry32(seed);
  const grow = (bx: number, by: number, angle: number, len: number, thick: number, depth: number) => {
    const ex = bx + Math.cos(angle) * len;
    const ey = by + Math.sin(angle) * len;
    img.line(bx, by, ex, ey, thick > 1 ? tokens.trunk1 : tokens.trunk0, thick);
    if (thick > 1) img.line(bx - 1, by, ex - 1, ey, tokens.trunk2, 1);
    if (depth <= 0) return;
    const spread = 0.35 + random() * 0.35;
    grow(ex, ey, angle - spread, len * (0.62 + random() * 0.18), Math.max(1, thick - 1), depth - 1);
    grow(ex, ey, angle + spread, len * (0.62 + random() * 0.18), Math.max(1, thick - 1), depth - 1);
    if (random() < 0.35) grow(ex, ey, angle + (random() - 0.5) * 0.3, len * 0.5, 1, depth - 2);
  };
  const up = -Math.PI / 2;
  grow(x, y, up - 0.55, size * 0.32, 2, 4);
  grow(x, y, up + 0.5, size * 0.3, 2, 4);
  grow(x, y, up + 0.05, size * 0.36, 2, 4);
}

function trunk(img: PixelImage, cx: number, fromY: number, toY: number, half: number, lean: number, tokens: SeasonTokens, seed: number): void {
  const colors = [tokens.trunk0, tokens.trunk1, tokens.trunk2];
  for (let y = fromY; y >= toY; y--) {
    const t = (fromY - y) / Math.max(1, fromY - toY);
    const flare = y > fromY - 3 ? (3 - (fromY - y)) * 0.8 : 0;
    const h = half * (1 - t * 0.35) + flare;
    const xc = cx + lean * t;
    const x0 = Math.round(xc - h);
    const x1 = Math.round(xc + h);
    for (let x = x0; x <= x1; x++) {
      let tone = 1;
      if (x === x0) tone = 2;
      else if (x >= x1 - (h > 2.4 ? 1 : 0)) tone = 0;
      if (tone === 1 && hash2(x, y >> 1, seed) < 0.18) tone = 0;
      img.set(x, y, colors[tone]);
    }
  }
}

export interface OakOptions {
  w: number;
  h: number;
  leaf: LeafSet;
  /** Spring blossom tree: pink canopy with white specks. */
  blossom?: boolean;
}

export function oak(seed: number, season: Season, tokens: SeasonTokens, o: OakOptions): PixelImage {
  const img = new PixelImage(o.w, o.h);
  const random = mulberry32(seed);
  const cx = o.w / 2 + (random() - 0.5) * 2;
  const canopyY = o.h * 0.36;
  const rx = o.w * 0.44;
  const ry = o.h * 0.3;
  const lean = (random() - 0.5) * o.w * 0.1;
  const trunkTop = Math.round(canopyY + ry * 0.25);
  const half = Math.max(1.5, o.w * 0.065);

  if (season === 'winter') {
    trunk(img, cx, o.h - 1, trunkTop - 2, half, lean, tokens, seed);
    bareBranches(img, cx + lean, trunkTop, o.h, tokens, seed + 1);
    return img;
  }

  trunk(img, cx, o.h - 1, trunkTop, half, lean, tokens, seed);

  const clumps: Clump[] = [{ x: cx + lean, y: canopyY, r: Math.min(rx, ry) * 0.78 }];
  const count = 7 + Math.floor(random() * 4);
  for (let i = 0; i < count; i++) {
    const a = random() * Math.PI * 2;
    const d = Math.sqrt(random()) * 0.8;
    clumps.push({
      x: cx + lean + Math.cos(a) * rx * d,
      y: canopyY + Math.sin(a) * ry * d * 0.85,
      r: ry * (0.42 + random() * 0.3)
    });
  }

  // A few branches peek out between clumps.
  clumps.slice(1, 4).forEach((c) => img.line(cx + lean, trunkTop, c.x, c.y + c.r * 0.4, tokens.trunk0, 2));

  const set: LeafSet = o.blossom && season === 'spring' ? 'leafB' : o.blossom && season === 'autumn' ? 'leafB' : o.leaf;
  paintClumps(img, clumps, ramp(tokens, set), seed, {
    centerY: canopyY,
    spanY: ry,
    holes: season === 'autumn' ? 0.05 : 0,
    speckle: o.blossom && season === 'spring' ? { chance: 0.07, color: tokens.flowerC } : undefined
  });
  return img;
}

export function pine(seed: number, season: Season, tokens: SeasonTokens, o: { w: number; h: number }): PixelImage {
  const img = new PixelImage(o.w, o.h);
  const random = mulberry32(seed);
  const cx = o.w / 2;
  const colors = ramp(tokens, 'pine');
  for (let y = Math.round(o.h * 0.8); y < o.h; y++) {
    img.set(cx - 1, y, tokens.trunk2);
    img.set(cx, y, tokens.trunk1);
    img.set(cx + 1, y, tokens.trunk0);
  }

  const tiers = 5 + Math.floor(random() * 2);
  const top = 0;
  const bottom = o.h * 0.86;
  for (let i = tiers - 1; i >= 0; i--) {
    const tierTop = top + (bottom - top) * (i / tiers) * 0.9;
    const tierBottom = top + (bottom - top) * ((i + 1) / tiers) + 2;
    const maxHalf = (o.w / 2 - 1) * (0.3 + (0.7 * (i + 1)) / tiers);
    for (let y = Math.floor(tierTop); y <= tierBottom; y++) {
      const t = (y - tierTop) / Math.max(1, tierBottom - tierTop);
      const half = 0.8 + (maxHalf - 0.8) * Math.pow(t, 0.8) + hash2(i, y, seed) * 1.4;
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const rel = (x + 0.5 - cx) / Math.max(1, half);
        if (Math.abs(rel) > 1) continue;
        if (t > 0.86 && hash2(x, y, seed + 4) < 0.45) continue;
        let v = 0.62 - rel * 0.32 + (hash2(x >> 1, y, seed + 2) - 0.5) * 0.3;
        if (t > 0.78) v -= 0.3;
        if (t < 0.2) v += 0.08;
        img.set(x, y, colors[toneOf(v)]);
      }
    }
  }
  if (season === 'winter') {
    // Frosted needle tips.
    for (let y = 0; y < o.h; y++) {
      for (let x = 0; x < o.w; x++) {
        if (img.opaque(x, y) && !img.opaque(x, y + 1) && hash2(x, y, seed + 8) < 0.35) img.set(x, y, tokens.snow0);
      }
    }
  }
  return img;
}

export function bush(seed: number, season: Season, tokens: SeasonTokens, o: { w: number; h: number; leaf: LeafSet }): PixelImage {
  const img = new PixelImage(o.w, o.h);
  const random = mulberry32(seed);
  const clumps: Clump[] = [];
  const count = 3 + Math.floor(random() * 2);
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const middle = 1 - Math.abs(t - 0.5) * 2;
    // Keep every clump inside the image (edges are noisy up to ~1.08r) so the outline stays round.
    const r = o.h * (0.34 + middle * 0.12 + random() * 0.04);
    const x = r * 1.1 + t * (o.w - r * 2.2);
    clumps.push({ x, y: o.h - r * 0.8, r });
  }
  const speckle =
    season === 'summer'
      ? { chance: 0.05, color: tokens.flowerB }
      : season === 'spring'
        ? { chance: 0.06, color: tokens.flowerA }
        : undefined;
  paintClumps(img, clumps, ramp(tokens, o.leaf), seed, { centerY: o.h * 0.4, spanY: o.h * 0.5, speckle });
  return img;
}

/** The ink around the PixelLab trees (they come outlined, like the characters). */
const TREE_OUTLINE = '#14110d';

/**
 * A tree drawn with PixelLab (tree-art.ts), coloured for the season like the procedural ones: its
 * four foliage tones take the `leaf` ramp (or the pine ramp), its bark the trunk tones. In winter an
 * oak swaps to its bare drawing (`<name>-winter`) and pines get frosted needle tips. `flip` mirrors
 * it, so one drawing gives a couple of different-looking trees; `blossom` adds spring blossom and
 * `flowers` the bushes' spring and summer flowers.
 */
export function artTree(
  name: string,
  season: Season,
  tokens: SeasonTokens,
  o: TreeOptions
): PixelImage {
  const key = season === 'winter' && TREE_ART[`${name}-winter`] ? `${name}-winter` : name;
  const art = reshape(TREE_ART[key], o.grow?.[key] ?? []);
  const h = art.length;
  const w = art[0].length;
  const img = new PixelImage(w, h);
  const set = o.blossom && (season === 'spring' || season === 'autumn') ? 'leafB' : o.leaf;
  const leaves = ramp(tokens, set);
  const bark = [tokens.trunk0, tokens.trunk1, tokens.trunk2];
  const seed = o.seed ?? 0;
  art.forEach((row, y) => {
    for (let i = 0; i < w; i++) {
      const c = row[i];
      if (c === '.') continue;
      const x = o.flip ? w - 1 - i : i;
      let color: string | RGB = c === 'o' ? TREE_OUTLINE : c >= 'a' ? bark[c.charCodeAt(0) - 97] : leaves[+c];
      if (o.blossom && season === 'spring' && c >= '1' && c <= '3' && hash2(x, y, seed + 11) < 0.07) color = tokens.flowerC;
      // Bushes flower in spring and summer, like the procedural ones did
      if (o.flowers && c >= '1' && c <= '3' && hash2(x, y, seed + 11) < 0.05) {
        if (season === 'spring') color = tokens.flowerA;
        else if (season === 'summer') color = tokens.flowerB;
      }
      img.set(x, y, o.cool ? cooled(color) : color);
    }
  });
  if (season === 'winter' && o.leaf === 'pine') {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (img.opaque(x, y) && !img.opaque(x, y - 1) && hash2(x, y, seed + 8) < 0.5) img.set(x, y, o.cool ? cooled(tokens.snow0) : tokens.snow0);
      }
    }
  }
  return o.scale ? shrink(img, o.scale) : img;
}

/** Rows to repeat in a tree drawing to make it taller: [first row, row after the last, extra copies]. A negative count cuts those rows out instead. */
export type TreeGrow = readonly [number, number, number];

export interface TreeOptions {
  leaf: LeafSet | 'pine';
  flip?: boolean;
  blossom?: boolean;
  flowers?: boolean;
  seed?: number;
  /** Per drawing (`oak`, `oak-winter`...): rows repeated or cut to set the tree's height without resampling it. */
  grow?: Readonly<Record<string, readonly TreeGrow[]>>;
  /** Shrinks the tree (nearest pixel), for the smaller trees of the middle row. */
  scale?: number;
  /** Pulls the colours toward a cool haze, for trees further away. */
  cool?: boolean;
}

/** Repeats or cuts whole rows (bottom ones first, so the row numbers of the others stay valid). */
function reshape(art: readonly string[], ops: readonly TreeGrow[]): readonly string[] {
  const rows = [...art];
  for (const [start, end, times] of [...ops].sort((a, b) => b[0] - a[0])) {
    const block = rows.slice(start, end);
    if (times < 0) rows.splice(start, end - start);
    else for (let i = 0; i < times; i++) rows.splice(end, 0, ...block);
  }
  return rows;
}

const HAZE = hex('#7f95b5');

function cooled(color: string | RGB): RGB {
  return mix(typeof color === 'string' ? hex(color) : color, HAZE, 0.22);
}

function shrink(src: PixelImage, k: number): PixelImage {
  const w = Math.round(src.w * k);
  const h = Math.round(src.h * k);
  const out = new PixelImage(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Sample from the bottom up, so the trunk's foot stays on the last row
      const sx = Math.min(src.w - 1, Math.floor((x + 0.5) / k));
      const sy = src.h - 1 - Math.min(src.h - 1, Math.floor((h - 1 - y + 0.5) / k));
      if (src.opaque(sx, sy)) out.set(x, y, src.get(sx, sy));
    }
  }
  return out;
}
