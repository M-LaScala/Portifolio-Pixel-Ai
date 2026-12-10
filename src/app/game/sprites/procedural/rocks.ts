import type { Season } from '../../../core/atmosphere/atmosphere.model';
import { PixelImage } from '../../engine/pixel-image';
import { hash2, mulberry32 } from '../../engine/random';
import type { SeasonTokens } from '../palettes';

interface Blob {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

const LIGHT_X = -0.6;
const LIGHT_Y = -0.8;

/** Shades a union of ellipses as chunky stone with a dark rim, highlights and cracks. */
function paintStone(img: PixelImage, blobs: Blob[], tokens: SeasonTokens, seed: number, groundY = img.h): void {
  const colors = [tokens.stone0, tokens.stone1, tokens.stone2, tokens.stone3];
  const field = (x: number, y: number) => {
    let best = -Infinity;
    let blob: Blob | null = null;
    for (const b of blobs) {
      const dx = (x + 0.5 - b.x) / b.rx;
      const dy = (y + 0.5 - b.y) / b.ry;
      const angle = Math.atan2(dy, dx);
      const edge = 0.9 + 0.16 * hash2(Math.round(angle * 3), Math.round(b.x), seed);
      const v = 1 - Math.hypot(dx, dy) / edge;
      if (v > best) {
        best = v;
        blob = b;
      }
    }
    return { v: best, blob };
  };
  for (let y = 0; y < Math.min(img.h, groundY); y++) {
    for (let x = 0; x < img.w; x++) {
      const { v, blob } = field(x, y);
      if (v <= 0 || !blob) continue;
      const nx = (x + 0.5 - blob.x) / blob.rx;
      const ny = (y + 0.5 - blob.y) / blob.ry;
      let s = 0.48 + 0.5 * (nx * LIGHT_X + ny * LIGHT_Y);
      s += (hash2(x >> 1, y >> 1, seed + 2) - 0.5) * 0.22;
      let tone = s < 0.3 ? 0 : s < 0.55 ? 1 : s < 0.8 ? 2 : 3;
      if (v < 0.07) tone = 0;
      if (hash2(x, y >> 2, seed + 6) < 0.04 && tone > 0) tone -= 1;
      img.set(x, y, colors[tone]);
    }
  }
}

export function boulder(seed: number, tokens: SeasonTokens, w: number, h: number): PixelImage {
  const img = new PixelImage(w, h);
  const random = mulberry32(seed);
  const blobs: Blob[] = [{ x: w / 2, y: h * 0.62, rx: w * 0.46, ry: h * 0.55 }];
  if (w > 14) blobs.push({ x: w * (0.3 + random() * 0.4), y: h * 0.4, rx: w * 0.3, ry: h * 0.4 });
  paintStone(img, blobs, tokens, seed);
  return img;
}

/**
 * The rocky outcrop with a cave mouth that houses the treasure chest (CV area).
 * Moss grows on top in warm seasons; the registry adds snow in winter.
 */
export function caveRock(seed: number, season: Season, tokens: SeasonTokens, w: number, h: number): PixelImage {
  const img = new PixelImage(w, h);
  const random = mulberry32(seed);
  const blobs: Blob[] = [
    { x: w * 0.5, y: h * 0.7, rx: w * 0.48, ry: h * 0.62 },
    { x: w * 0.32, y: h * 0.42, rx: w * 0.26, ry: h * 0.36 },
    { x: w * 0.66, y: h * 0.36, rx: w * 0.24, ry: h * 0.34 },
    { x: w * (0.45 + random() * 0.1), y: h * 0.18, rx: w * 0.16, ry: h * 0.2 }
  ];
  paintStone(img, blobs, tokens, seed);

  // Cave mouth: a dark arch with a lit inner rim.
  const mouthW = w * 0.34;
  const mouthH = h * 0.56;
  const mx = w * 0.5;
  for (let y = Math.floor(h - mouthH); y < h; y++) {
    for (let x = Math.floor(mx - mouthW / 2); x <= Math.ceil(mx + mouthW / 2); x++) {
      const dx = (x + 0.5 - mx) / (mouthW / 2);
      const dy = (y + 0.5 - h) / mouthH;
      const d = Math.hypot(dx, dy);
      if (d > 1) continue;
      if (d > 0.9) img.set(x, y, tokens.stone0);
      else img.set(x, y, d > 0.7 ? '#241c2a' : '#150f19');
    }
  }

  if (season !== 'winter') {
    const moss = season === 'autumn' ? [tokens.grass0, tokens.grass1] : [tokens.grass1, tokens.grass2];
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        if (!img.opaque(x, y)) continue;
        if (!img.opaque(x, y - 1) && hash2(x, 3, seed) < 0.75) {
          img.set(x, y, moss[1]);
          if (hash2(x, 5, seed) < 0.5) img.set(x, y + 1, moss[0]);
        }
        break;
      }
    }
  }
  return img;
}
