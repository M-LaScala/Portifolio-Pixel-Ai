import type { Season } from '../../core/atmosphere/atmosphere.model';
import { PixelImage } from '../engine/pixel-image';
import { hash2, mulberry32, periodicFbm, range } from '../engine/random';
import type { SeasonTokens } from '../sprites/palettes';
import { LOCATIONS, RIVER, WORLD_PAD, WORLD_WIDTH } from './layout';
import { CLIFFS, FOREST, MOUNTAINS } from './scenery-art';
import { SKY_ART } from './sky-art';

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

/**
 * The far mountains, drawn with PixelLab (scenery-art.ts): a 256 px range and its mirror image, so
 * the 512 px strip loops without a seam. Its four shades take the season's mountain colours (the
 * brightest, the snow caps, turns white in winter).
 */
function mountains(tokens: SeasonTokens): PixelImage {
  const shades = [tokens.mountain0, tokens.mountain1, tokens.mountain2, tokens.mountain3];
  const w = MOUNTAINS[0].length;
  const img = new PixelImage(w * 2, MOUNTAINS.length);
  MOUNTAINS.forEach((row, y) => {
    for (let x = 0; x < w; x++) {
      const c = row[x];
      if (c === '.') continue;
      img.set(x, y, shades[+c]);
      img.set(w * 2 - 1 - x, y, shades[+c]);
    }
  });
  return img;
}

/** Craggy rock spires between the mountains and the hills (sharp ridged noise, layered strata). */
/**
 * The rocky cliffs between the mountains and the hills, drawn with PixelLab (scenery-art.ts) and
 * mirrored into a seamless strip: rock in the season's four rock tones, grass on the ledges in spring
 * and summer (dry in autumn), and snow on the ledges and the top of every crag in winter.
 */
function cliffs(tokens: SeasonTokens, season: Season): PixelImage {
  const rock = [tokens.rock0, tokens.rock1, tokens.rock2, tokens.rock3];
  const grass = season === 'winter' ? tokens.snow1 : season === 'autumn' ? tokens.hill1 : tokens.hill2;
  const w = CLIFFS[0].length;
  const img = new PixelImage(w * 2, CLIFFS.length);
  CLIFFS.forEach((row, y) => {
    for (let x = 0; x < w; x++) {
      const c = row[x];
      if (c === '.') continue;
      const top = y === 0 || CLIFFS[y - 1][x] === '.';
      let color = c === 'g' ? grass : rock[+c];
      if (season === 'winter' && top) color = tokens.snow0;
      img.set(x, y, color);
      img.set(w * 2 - 1 - x, y, color);
    }
  });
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

/**
 * The far forest, drawn with PixelLab (scenery-art.ts) and mirrored into a seamless 512 px strip:
 * its pines, leafy trees and trunks take the season's colours (the leaves go orange in autumn and
 * grey in winter, when the pines also catch some snow).
 */
function farForest(tokens: SeasonTokens, season: Season): PixelImage {
  const colors: Record<string, string> = {
    a: tokens.pine0, b: tokens.pine1, c: tokens.pine2,
    d: tokens.leaf0, e: tokens.leaf1, f: tokens.leaf2,
    g: tokens.trunk0, h: tokens.trunk1
  };
  const w = FOREST[0].length;
  const img = new PixelImage(w * 2, FOREST.length);
  // In winter the snow settles in clumps on top of each layer of pine branches: the top pixel of
  // every pine run (and the one under it, on wider runs), in the darker snow tone so it sits back
  // behind the foreground snow instead of reading as scattered 1 px noise.
  const pine = (x: number, y: number): boolean => {
    const c = FOREST[y]?.[x];
    return c === 'a' || c === 'b' || c === 'c';
  };
  const snowAt = (x: number, y: number): boolean => {
    if (!pine(x, y)) return false;
    if (!pine(x, y - 1)) return pine(x - 1, y) || pine(x + 1, y);
    return !pine(x, y - 2) && pine(x - 1, y - 1) && pine(x + 1, y - 1) && pine(x - 1, y) && pine(x + 1, y);
  };
  FOREST.forEach((row, y) => {
    for (let x = 0; x < w; x++) {
      const c = row[x];
      if (c === '.') continue;
      const snowy = season === 'winter' && snowAt(x, y);
      const color = snowy ? tokens.snow0 : colors[c];
      img.set(x, y, color);
      img.set(w * 2 - 1 - x, y, color);
    }
  });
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
      // Frost in winter: rime on the bank, thick under the snow line and thinning out downwards.
      if (season === 'winter') {
        const frost = hash2(x, y, 78);
        const depth = (y - T) / (H - T);
        if (frost < 0.45 - depth * 0.55) img.set(x, y, frost < 0.12 ? tokens.snow1 : tokens.snow0);
      }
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
        // A soft surface line with a few glints: a bright full row read as loose shards between the legs.
        const n = hash2(x, y, 79);
        img.set(x, y, frozen ? (n < 0.25 ? '#e6f2fa' : '#cfe4f0') : n < 0.18 ? tokens.water2 : tokens.water1);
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
export const CLOUD_COUNT = 7;

/** Puffy cloud shapes (white body, grey underside), one per frame. Tinted by the mood at draw time. */
/**
 * A drawing from sky-art.ts (PixelLab) as a PixelImage, optionally inside a bigger frame (`frame`,
 * drawn centred at the bottom) and with its colours passed through `recolor`.
 */
export function skyArt(name: string, frame?: { w: number; h: number }, recolor: (c: string) => string = (c) => c): PixelImage {
  const art = SKY_ART.find((a) => a.name === name)!;
  const w = art.rows[0].length;
  const h = art.rows.length;
  const img = new PixelImage(frame?.w ?? w, frame?.h ?? h);
  const ox = Math.floor((img.w - w) / 2);
  const oy = img.h - h;
  art.rows.forEach((row, y) => {
    for (let x = 0; x < w; x++) if (row[x] !== '.') img.set(ox + x, oy + y, recolor(art.colors[SKY_KEYS.indexOf(row[x])]));
  });
  return img;
}

const SKY_KEYS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** The PixelLab clouds, each centred on the bottom of a CLOUD_W x CLOUD_H frame (the engine tints them). */
export function cloudImages(): PixelImage[] {
  return Array.from({ length: CLOUD_COUNT }, (_, c) => skyArt(`cloud.${c}`, { w: CLOUD_W, h: CLOUD_H }));
}
