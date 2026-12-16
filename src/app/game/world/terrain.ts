import type { Season } from '../../core/atmosphere/atmosphere.model';
import { PixelImage } from '../engine/pixel-image';
import { hash2, mulberry32, periodicFbm, range } from '../engine/random';
import type { SeasonTokens } from '../sprites/palettes';
import { LOCATIONS, RIVER, WORLD_PAD, WORLD_WIDTH } from './layout';

/**
 * Procedural scenery that is too big to hand-draw: the distant mountains, cliffs, hills and forest,
 * the ground strip and the clouds. Everything is seeded, so the world looks the same on every visit
 * (only the season palette changes).
 */

export interface BackdropLayer {
  /** Sprite id (the art lives in the sprite registry, so it can be replaced by a PNG). */
  id: string;
  /** 0 = fixed to the screen, 1 = moves with the ground. */
  parallax: number;
  /** How far below the ground line the bottom edge sits. */
  sink: number;
  /** Atmospheric haze applied after the layer is drawn (stacks with the following layers). */
  haze: number;
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function mountains(tokens: SeasonTokens, season: Season): PixelImage {
  const W = 768;
  const H = 184;
  const img = new PixelImage(W, H);
  const heights: number[] = [];
  for (let x = 0; x < W; x++) {
    const n = periodicFbm(x, W, 190, 4, 11);
    const detail = periodicFbm(x, W, 22, 2, 12);
    heights.push(44 + 124 * smoothstep(0.28, 0.74, n) + detail * 12);
  }
  const snowLine = season === 'winter' ? 74 : season === 'autumn' ? 124 : 132;
  for (let x = 0; x < W; x++) {
    const h = Math.round(heights[x]);
    const slope = heights[(x + 2) % W] - heights[(x - 2 + W) % W];
    for (let y = H - h; y < H; y++) {
      const depth = y - (H - h);
      let color = tokens.mountain1;
      if (slope > 1.2) color = tokens.mountain2;
      else if (slope < -1.2) color = tokens.mountain0;
      else if (slope > 0.4 && hash2(x, y, 3) < 0.5) color = tokens.mountain2;
      // Gullies: thin dark streaks running down from the ridges.
      if (hash2(x, 0, 21) < 0.06 && depth > 6 && depth < 26 + hash2(x, 1, 21) * 24) color = tokens.mountain0;
      const cap = h - snowLine;
      if (cap > 0 && depth < cap * 0.55 + hash2(x, y, 9) * 3) color = slope < -1.2 ? tokens.snow0 : tokens.mountain3;
      img.set(x, y, color);
    }
  }
  return img;
}

/** Craggy rock spires between the mountains and the hills (sharp ridged noise, layered strata). */
function cliffs(tokens: SeasonTokens, season: Season): PixelImage {
  const W = 640;
  const H = 120;
  const img = new PixelImage(W, H);
  const heights: number[] = [];
  for (let x = 0; x < W; x++) {
    const n = periodicFbm(x, W, 120, 3, 31);
    const ridge = 1 - Math.abs(n * 2 - 1);
    const jag = periodicFbm(x, W, 9, 2, 32);
    heights.push(22 + 92 * Math.pow(smoothstep(0.35, 0.95, ridge), 1.6) + jag * 8);
  }
  for (let x = 0; x < W; x++) {
    const h = Math.round(heights[x]);
    const slope = heights[(x + 1) % W] - heights[(x - 1 + W) % W];
    for (let y = H - h; y < H; y++) {
      const depth = y - (H - h);
      let color = slope > 0.9 ? tokens.rock2 : slope < -0.9 ? tokens.rock0 : tokens.rock1;
      // Horizontal strata, broken up so they read as rock layers rather than stripes.
      const strata = (y + Math.floor(hash2(Math.floor(x / 6), 0, 41) * 5)) % 8 === 0;
      if (strata && hash2(x, y, 45) < 0.7) color = tokens.rock0;
      if (depth === 0) color = season === 'winter' ? tokens.snow1 : slope < -0.9 ? tokens.rock2 : tokens.rock3;
      else if (season === 'winter' && depth < 3 && hash2(x, y, 47) < 0.7) color = tokens.snow0;
      else if ((season === 'spring' || season === 'summer') && depth < 2 && hash2(x, 3, 46) < 0.4) color = tokens.hill2;
      img.set(x, y, color);
    }
  }
  return img;
}

function hills(tokens: SeasonTokens, season: Season): PixelImage {
  const W = 640;
  const H = 60;
  const img = new PixelImage(W, H);
  for (let x = 0; x < W; x++) {
    const h = Math.round(16 + 34 * periodicFbm(x, W, 150, 3, 51));
    for (let y = H - h; y < H; y++) {
      const depth = y - (H - h);
      let color = depth < 2 ? tokens.hill3 : depth < 9 ? tokens.hill2 : depth < 20 ? tokens.hill1 : tokens.hill0;
      if ((depth === 9 || depth === 20) && (x + y) % 2 === 0) color = depth === 9 ? tokens.hill1 : tokens.hill0;
      img.set(x, y, color);
    }
    // Little trees dotted along the ridge.
    if (hash2(x, 0, 52) < 0.07) {
      const th = 3 + Math.floor(hash2(x, 1, 52) * 4);
      const tree = season === 'winter' ? tokens.pine1 : tokens.hill0;
      for (let i = 0; i < th; i++) {
        const half = Math.floor((i / th) * 2);
        for (let d = -half; d <= half; d++) img.set(x + d, H - h - th + i + 1, tree);
      }
    }
  }
  return img;
}

function farForest(tokens: SeasonTokens, season: Season): PixelImage {
  const W = 512;
  const H = 64;
  const img = new PixelImage(W, H);
  const random = mulberry32(61);
  const base = H - 10;
  for (let x = 0; x < W; x++) for (let y = base; y < H; y++) img.set(x, y, tokens.pine0);
  for (let x = -8; x < W + 8; x += Math.round(range(random, 4, 8))) {
    const isPine = season === 'winter' || random() < 0.6;
    const h = Math.round(range(random, 22, 50));
    if (isPine) {
      const half = Math.round(h * 0.2);
      for (let i = 0; i < h; i++) {
        const w = Math.round((i / h) * half) + (i % 4 === 3 ? 1 : 0);
        for (let d = -w; d <= w; d++) {
          const xx = (((x + d) % W) + W) % W;
          const lit = d < 0 && d > -w;
          let color = lit ? tokens.pine2 : tokens.pine1;
          if (season === 'winter' && i % 4 === 0 && hash2(xx, i, 62) < 0.6) color = tokens.snow0;
          img.set(xx, base - h + i + 1, color);
        }
      }
    } else {
      const r = Math.round(h * 0.28);
      const cy = base - h + r + 2;
      for (let dy = -r; dy <= H; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const inBlob = dx * dx + dy * dy * 1.3 <= r * r || (dy > 0 && Math.abs(dx) <= r - dy * 0.15);
          if (!inBlob || cy + dy >= H) continue;
          const xx = (((x + dx) % W) + W) % W;
          const color = dx + dy < -r * 0.5 ? tokens.leaf2 : dx + dy > r * 0.6 ? tokens.leaf0 : tokens.leaf1;
          img.set(xx, cy + dy, color);
        }
      }
    }
  }
  return img;
}

/** The distant layers, back to front, with the generator of each one's art. */
export const BACKDROP: readonly (BackdropLayer & { build: (tokens: SeasonTokens, season: Season) => PixelImage })[] = [
  { id: 'scenery.mountains', build: mountains, parallax: 0.06, sink: 2, haze: 0.42 },
  { id: 'scenery.cliffs', build: cliffs, parallax: 0.16, sink: 0, haze: 0.3 },
  { id: 'scenery.hills', build: hills, parallax: 0.3, sink: 0, haze: 0.18 },
  { id: 'scenery.forest', build: farForest, parallax: 0.52, sink: 2, haze: 0.1 }
];

/** Height of the ground strip below the ground line (the lake starts right after it). */
export const GROUND_DEPTH = 13;
/** Rows of grass blades drawn above the ground line. */
export const GROUND_LIP = 4;
/** Rows of river water at the bottom of the gap under the bridge. */
export const RIVER_ROWS = 3;

export interface GroundStrip {
  canvas: HTMLCanvasElement;
  /** World x of the canvas' left edge. */
  x0: number;
}

/** World x of the ground strip's left edge (the strip runs the whole map plus the padding). */
export const GROUND_X0 = -WORLD_PAD;

/** The ground strip: grass lip, dirt bank, the paths to each place and the river gap under the bridge. */
export function groundImage(tokens: SeasonTokens, season: Season): PixelImage {
  const x0 = GROUND_X0;
  const W = WORLD_WIDTH + WORLD_PAD * 2;
  const H = GROUND_LIP + GROUND_DEPTH;
  const img = new PixelImage(W, H);
  const T = GROUND_LIP;
  const paths = Object.values(LOCATIONS).map((l) => l.standX - x0 + 10);
  const onPath = (x: number) => paths.some((p) => Math.abs(x - p) < 22 - hash2(x, 0, 71) * 8);

  for (let x = 0; x < W; x++) {
    // Dirt bank.
    for (let y = T; y < H; y++) {
      const n = hash2(x, y, 72);
      img.set(x, y, n < 0.12 ? tokens.dirt2 : n > 0.9 ? tokens.dirt0 : tokens.dirt1);
    }
    img.set(x, H - 1, tokens.dirt0);
    // Grass surface (trodden into a dirt path in front of each landmark).
    const path = season !== 'winter' && onPath(x);
    img.set(x, T, path ? tokens.dirt3 : hash2(x, 1, 73) < 0.25 ? tokens.grass2 : tokens.grass3);
    img.set(x, T + 1, path ? tokens.dirt2 : tokens.grass2);
    img.set(x, T + 2, path ? tokens.dirt2 : tokens.grass1);
    const drip = path ? 0 : Math.floor(hash2(x, 2, 74) * 3.2);
    for (let d = 0; d < drip; d++) img.set(x, T + 3 + d, d === drip - 1 ? tokens.grass0 : tokens.grass1);
    // Blades above the line.
    if (!path && hash2(x, 3, 75) < 0.42) {
      const h = 1 + Math.floor(hash2(x, 4, 75) * 3);
      for (let i = 1; i <= h; i++) img.set(x, T - i, i === h ? tokens.grass3 : tokens.grass2);
      if ((season === 'spring' || season === 'summer') && hash2(x, 5, 76) < 0.06) {
        const flower = [tokens.flowerA, tokens.flowerB, tokens.flowerC][Math.floor(hash2(x, 6, 76) * 3)];
        img.set(x, T - h - 1, flower);
      }
    }
  }
  // Cobbles in the bank.
  const random = mulberry32(77);
  for (let i = 0; i < W / 7; i++) {
    const cx = Math.floor(random() * W);
    const cy = T + 4 + Math.floor(random() * (GROUND_DEPTH - 6));
    const w = 3 + Math.floor(random() * 3);
    for (let dx = 0; dx < w; dx++) {
      // The strip is tiled around the world loop: a stone at the end continues at the start.
      const x = (cx + dx) % W;
      img.set(x, cy, dx === 0 ? tokens.stone1 : tokens.stone2);
      img.set(x, cy + 1, dx === w - 1 ? tokens.stone0 : tokens.stone1);
      if (dx > 0 && dx < w - 1) img.set(x, cy - 1, tokens.stone3);
    }
  }
  // The river under the fishing bridge: the banks drop away, the gap is open (the far trees show
  // through, drawn by the engine) and the river runs along the bottom.
  const r0 = RIVER.x0 - x0;
  const r1 = RIVER.x1 - x0;
  const surface = H - RIVER_ROWS;
  const frozen = season === 'winter';
  for (let x = r0; x <= r1; x++) {
    for (let y = 0; y < T; y++) img.clear(x, y);
    for (let y = T; y < H; y++) {
      const edge = x - r0 < 2 || r1 - x < 2;
      if (edge) {
        img.set(x, y, y < surface ? tokens.dirt0 : tokens.stone1);
      } else if (y < surface) {
        img.clear(x, y);
      } else if (y === surface) {
        img.set(x, y, frozen ? '#e6f2fa' : tokens.water2);
      } else {
        const n = hash2(x, y, 79);
        img.set(x, y, frozen ? (n < 0.2 ? '#cfe4f0' : tokens.water2) : n < 0.08 ? tokens.water2 : n < 0.5 ? tokens.water1 : tokens.water0);
      }
    }
  }
  return img;
}

/**
 * The snow that settles on the ground strip: column by column it shows once `cover` (0..1) passes that
 * column's own threshold, so it builds up in patches. Columns over the river stay clear.
 */
export function buildSnowCover(cover: number): GroundStrip {
  const x0 = -WORLD_PAD;
  const W = WORLD_WIDTH + WORLD_PAD * 2;
  const img = new PixelImage(W, GROUND_LIP + 3);
  const T = GROUND_LIP;
  for (let x = 0; x < W; x++) {
    const wx = x + x0;
    if (wx >= RIVER.x0 && wx <= RIVER.x1) continue;
    const n = (hash2(x, 0, 301) + hash2(x >> 3, 1, 302)) / 2;
    if (n > cover) continue;
    const deep = cover - n > 0.25;
    img.set(x, T, '#f4f8ff');
    img.set(x, T + 1, hash2(x, 2, 303) < 0.5 ? '#dfe8f4' : '#f4f8ff');
    if (deep) {
      img.set(x, T - 1, '#f4f8ff');
      if (hash2(x, 3, 304) < 0.4) img.set(x, T + 2, '#dfe8f4');
    }
  }
  return { canvas: img.toCanvas(), x0 };
}

/** Size of every cloud frame: the shapes sit on its bottom edge, centred. */
export const CLOUD_W = 84;
export const CLOUD_H = 22;
export const CLOUD_COUNT = 9;

/** Puffy cloud shapes (white body, grey underside), one per frame. Tinted by the mood at draw time. */
export function cloudImages(): PixelImage[] {
  const random = mulberry32(91);
  const clouds: PixelImage[] = [];
  for (let c = 0; c < CLOUD_COUNT; c++) {
    const w = Math.round(range(random, 34, 84));
    const h = Math.round(range(random, 12, 22));
    const img = new PixelImage(CLOUD_W, CLOUD_H);
    const ox = Math.floor((CLOUD_W - w) / 2);
    const oy = CLOUD_H - h;
    const puffs = Array.from({ length: 3 + Math.floor(random() * 4) }, () => ({
      x: range(random, w * 0.2, w * 0.8),
      y: range(random, h * 0.35, h * 0.7),
      r: range(random, h * 0.3, h * 0.55)
    }));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const inside =
          puffs.some((p) => (x - p.x) ** 2 + ((y - p.y) * 1.3) ** 2 <= p.r * p.r) ||
          (y > h * 0.62 && y < h - 1 && x > w * 0.08 && x < w * 0.92);
        if (!inside) continue;
        const under = y > h * 0.66 || (y > h * 0.55 && (x + y) % 2 === 0);
        img.set(ox + x, oy + y, under ? '#c4cad6' : '#ffffff');
      }
    }
    clouds.push(img);
  }
  return clouds;
}
