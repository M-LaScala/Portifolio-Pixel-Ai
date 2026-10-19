import { Atmosphere } from '../../../core/atmosphere/atmosphere.types';
import { StageRenderer } from '../../../core/sprites/pixel-stage';
import {
  CLOUD_ROW,
  CLOUD_SHAPES,
  CRITTER_ROW,
  GROUND_COL,
  HILL_COL,
  SPRITE_FRAMES,
  SpriteSheets,
  TREE_COL,
  seasonRow
} from '../../../core/sprites/sprite-atlas';

type RGB = [number, number, number];

/** Height of the ground strip in low-resolution pixels (3 tiles of 16px). */
export const GROUND_HEIGHT = 48;

const SKY_LEVELS = 10;
const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const FADE_SECONDS = 0.9;
const TREE_SLOTS = [
  { at: 0.02, kind: 'oak' },
  { at: 0.1, kind: 'pine' },
  { at: 0.9, kind: 'pine' },
  { at: 0.97, kind: 'oak' }
] as const;

interface Star {
  x: number;
  y: number;
  phase: number;
  row: number;
}

interface Cloud {
  shape: number;
  x: number;
  y: number;
  speed: number;
  alpha: number;
}

interface Bird {
  x: number;
  y: number;
  speed: number;
  phase: number;
}

interface Firefly {
  x: number;
  y: number;
  phase: number;
}

interface Tree {
  x: number;
  kind: 'oak' | 'pine';
  phase: number;
}

interface Decor {
  x: number;
}

function parseColor(value: string, fallback: RGB): RGB {
  const match = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return fallback;
  const n = parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const approach = (current: number, target: number, step: number) =>
  current + Math.max(-step, Math.min(step, target - current));

/**
 * Renders the layered hero scenery (sky, stars, sun/moon, clouds, hills, trees, ground,
 * critters) from sprite sheets onto a low-resolution canvas.
 */
export class SceneRenderer implements StageRenderer {
  private atmosphere: Atmosphere = { time: 'day', season: 'spring', weather: 'clear' };
  private width = 0;
  private height = 0;

  private themeStale = true;
  private snap = true;
  private skyTarget: [RGB, RGB] = [
    [191, 227, 242],
    [238, 247, 225]
  ];
  private skyCurrent: [RGB, RGB] = [
    [191, 227, 242],
    [238, 247, 225]
  ];
  private skyDirty = true;
  private night = 0;
  private rain = 0;

  private readonly skyCanvas = document.createElement('canvas');
  private readonly landCanvas = document.createElement('canvas');
  private readonly landCtx = this.landCanvas.getContext('2d')!;

  private stars: Star[] = [];
  private clouds: Cloud[] = [];
  private birds: Bird[] = [];
  private fireflies: Firefly[] = [];
  private trees: Tree[] = [];
  private decor: Decor[] = [];

  constructor(private readonly sheets: SpriteSheets) {}

  setAtmosphere(atmosphere: Atmosphere): void {
    this.atmosphere = atmosphere;
    this.themeStale = true;
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.skyCanvas.width = this.landCanvas.width = width;
    this.skyCanvas.height = this.landCanvas.height = height;
    this.landCtx.imageSmoothingEnabled = false;
    this.skyDirty = true;

    const skyHeight = Math.max(20, height - GROUND_HEIGHT);
    const rand = Math.random;

    this.stars = Array.from({ length: Math.round(Math.min(90, width / 9)) }, () => ({
      x: Math.floor(rand() * width),
      y: Math.floor(rand() * skyHeight * 0.65),
      phase: rand() * 4,
      row: rand() < 0.2 ? 1 : 0
    }));

    this.clouds = Array.from({ length: 6 }, (_, i) => ({
      shape: i % CLOUD_SHAPES,
      x: rand() * (width + 64) - 64,
      y: 4 + Math.floor(rand() * skyHeight * 0.38),
      speed: 2 + rand() * 5,
      alpha: 1
    }));

    this.birds = Array.from({ length: 3 }, () => ({
      x: rand() * width,
      y: 12 + Math.floor(rand() * skyHeight * 0.35),
      speed: 14 + rand() * 10,
      phase: rand() * 4
    }));

    this.fireflies = Array.from({ length: Math.round(Math.min(18, width / 30)) }, () => ({
      x: rand() * width,
      y: height - GROUND_HEIGHT - 4 - rand() * 46,
      phase: rand() * Math.PI * 2
    }));

    const slots = width < 300 ? [TREE_SLOTS[0], TREE_SLOTS[3]] : TREE_SLOTS;
    this.trees = slots.map((slot) => ({ x: Math.round(slot.at * width - 24), kind: slot.kind, phase: rand() * 2 }));

    this.decor = [];
    for (let x = 18; x < width - 16; x += 36 + Math.floor(rand() * 70)) this.decor.push({ x });
  }

  draw(ctx: CanvasRenderingContext2D, time: number, dt: number): void {
    if (!this.width) return;
    if (this.themeStale) this.readTheme();
    this.updateFactors(dt);

    ctx.clearRect(0, 0, this.width, this.height);
    this.drawSky(ctx);
    this.drawStars(ctx, time);
    this.drawCelestial(ctx, time);
    this.drawClouds(ctx, dt);
    this.drawBirds(ctx, time, dt);
    this.drawLand(ctx, time);
    this.drawFireflies(ctx, time);
  }

  private get isRainy(): boolean {
    return this.atmosphere.weather === 'rain';
  }

  private readTheme(): void {
    this.themeStale = false;
    const style = getComputedStyle(document.documentElement);
    const mute = (c: RGB): RGB => {
      if (!this.isRainy) return c;
      const gray = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
      return c.map((v) => (gray + (v - gray) * 0.6) * 0.88) as RGB;
    };
    this.skyTarget = [
      mute(parseColor(style.getPropertyValue('--color-sky-top'), [191, 227, 242])),
      mute(parseColor(style.getPropertyValue('--color-sky-bottom'), [238, 247, 225]))
    ];
    if (this.snap) {
      this.skyCurrent = [[...this.skyTarget[0]], [...this.skyTarget[1]]];
      this.skyDirty = true;
    }
  }

  private updateFactors(dt: number): void {
    const step = this.snap ? 1 : dt / FADE_SECONDS;
    this.night = approach(this.night, this.atmosphere.time === 'night' ? 1 : 0, step);
    this.rain = approach(this.rain, this.isRainy ? 1 : 0, step);

    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < 3; i++) {
        const next = approach(this.skyCurrent[layer][i], this.skyTarget[layer][i], this.snap ? 255 : dt * 90);
        if (next !== this.skyCurrent[layer][i]) this.skyDirty = true;
        this.skyCurrent[layer][i] = next;
      }
    }
    this.snap = false;
  }

  private drawSky(ctx: CanvasRenderingContext2D): void {
    if (this.skyDirty) {
      this.renderSky();
      this.skyDirty = false;
    }
    ctx.drawImage(this.skyCanvas, 0, 0);
  }

  // Quantises the gradient into a few colour bands and blends them with ordered (Bayer) dithering.
  private renderSky(): void {
    const { width, height } = this;
    const sky = this.skyCanvas.getContext('2d')!;
    const image = sky.createImageData(width, height);
    const pixels = new Uint32Array(image.data.buffer);
    const [top, bottom] = this.skyCurrent;
    const levels = Array.from({ length: SKY_LEVELS }, (_, k) => {
      const t = k / (SKY_LEVELS - 1);
      const r = Math.round(top[0] + (bottom[0] - top[0]) * t);
      const g = Math.round(top[1] + (bottom[1] - top[1]) * t);
      const b = Math.round(top[2] + (bottom[2] - top[2]) * t);
      return (255 << 24) | (b << 16) | (g << 8) | r;
    });

    for (let y = 0; y < height; y++) {
      const level = (y / Math.max(1, height - 1)) * (SKY_LEVELS - 1);
      const lo = Math.min(SKY_LEVELS - 2, Math.floor(level));
      const frac = level - lo;
      for (let x = 0; x < width; x++) {
        pixels[y * width + x] = frac > BAYER_4[(y & 3) * 4 + (x & 3)] ? levels[lo + 1] : levels[lo];
      }
    }
    sky.putImageData(image, 0, 0);
  }

  private drawStars(ctx: CanvasRenderingContext2D, time: number): void {
    const sheet = this.sheets.stars;
    const alpha = this.night * (1 - this.rain * 0.65);
    if (!sheet || alpha < 0.02) return;
    ctx.globalAlpha = alpha;
    for (const star of this.stars) {
      const frame = Math.floor(time * 2.5 + star.phase) % SPRITE_FRAMES.stars;
      sheet.draw(ctx, frame, star.row, star.x - 4, star.y - 4);
    }
    ctx.globalAlpha = 1;
  }

  private drawCelestial(ctx: CanvasRenderingContext2D, time: number): void {
    const x = Math.round(this.width * 0.86 - 16);
    const y = Math.round(this.height * 0.12) + Math.round(Math.sin(time * 0.6) * 1.5);
    const dim = 1 - this.rain * 0.5;

    const sun = this.sheets.sun;
    if (sun && this.night < 0.98) {
      ctx.globalAlpha = (1 - this.night) * dim;
      sun.draw(ctx, Math.floor(time * 2.5) % SPRITE_FRAMES.sun, 0, x, y);
    }
    const moon = this.sheets.moon;
    if (moon && this.night > 0.02) {
      ctx.globalAlpha = this.night * dim;
      moon.draw(ctx, Math.floor(time * 1.2) % SPRITE_FRAMES.moon, 0, x, y);
    }
    ctx.globalAlpha = 1;
  }

  private drawClouds(ctx: CanvasRenderingContext2D, dt: number): void {
    const sheet = this.sheets.clouds;
    if (!sheet) return;
    const weather = this.atmosphere.weather;
    const visible = weather === 'sun' ? 3 : weather === 'clear' ? 4 : 6;
    const row = this.isRainy ? CLOUD_ROW.rain : this.atmosphere.time === 'night' ? CLOUD_ROW.night : CLOUD_ROW.day;
    const skyHeight = Math.max(20, this.height - GROUND_HEIGHT);

    this.clouds.forEach((cloud, index) => {
      cloud.x += cloud.speed * dt * (this.isRainy ? 1.6 : 1);
      if (cloud.x > this.width + 4) {
        cloud.x = -64 - Math.random() * 40;
        cloud.y = 4 + Math.floor(Math.random() * skyHeight * 0.38);
      }
      cloud.alpha = approach(cloud.alpha, index < visible ? 1 : 0, dt / FADE_SECONDS);
      if (cloud.alpha <= 0.01) return;
      ctx.globalAlpha = cloud.alpha * 0.92;
      sheet.draw(ctx, cloud.shape, row, cloud.x, cloud.y);
    });
    ctx.globalAlpha = 1;
  }

  private drawBirds(ctx: CanvasRenderingContext2D, time: number, dt: number): void {
    const sheet = this.sheets.critters;
    const alpha = (1 - this.night) * (1 - this.rain);
    if (!sheet || alpha < 0.02) return;
    ctx.globalAlpha = alpha;
    for (const bird of this.birds) {
      bird.x += bird.speed * dt;
      if (bird.x > this.width + 16) bird.x = -16;
      const frame = Math.floor(time * 8 + bird.phase) % SPRITE_FRAMES.bird;
      sheet.draw(ctx, frame, CRITTER_ROW.bird, bird.x, bird.y + Math.sin(time * 1.5 + bird.phase) * 3);
    }
    ctx.globalAlpha = 1;
  }

  private drawLand(ctx: CanvasRenderingContext2D, time: number): void {
    const land = this.landCtx;
    const { width, height } = this;
    const season = seasonRow(this.atmosphere.season);
    const groundTop = height - GROUND_HEIGHT;
    const windy = this.atmosphere.weather === 'rain' || this.atmosphere.weather === 'leaves';
    land.clearRect(0, 0, width, height);

    const hills = this.sheets.hills;
    if (hills) {
      for (const col of [HILL_COL.far, HILL_COL.near]) {
        for (let x = 0; x < width; x += hills.cellW) hills.draw(land, col, season, x, groundTop + 4 - hills.cellH);
      }
    }

    const ground = this.sheets.ground;
    if (ground) {
      for (let x = 0; x < width; x += ground.cellW) {
        ground.draw(land, GROUND_COL.top, season, x, groundTop);
        for (let y = groundTop + ground.cellH; y < height; y += ground.cellH) {
          ground.draw(land, GROUND_COL.fill, season, x, y);
        }
      }
      for (const item of this.decor) ground.draw(land, GROUND_COL.decor, season, item.x, groundTop + 5 - ground.cellH);
    }

    const trees = this.sheets.trees;
    if (trees) {
      const period = windy ? 0.7 : 1.3;
      for (const tree of this.trees) {
        const frame = Math.floor(time / period + tree.phase) % 2;
        trees.draw(land, TREE_COL[tree.kind] + frame, season, tree.x, groundTop + 6 - trees.cellH);
      }
    }

    land.globalCompositeOperation = 'source-atop';
    if (this.night > 0.01) {
      land.fillStyle = `rgba(18, 26, 72, ${0.52 * this.night})`;
      land.fillRect(0, 0, width, height);
    }
    if (this.rain > 0.01) {
      land.fillStyle = `rgba(60, 80, 95, ${0.14 * this.rain})`;
      land.fillRect(0, 0, width, height);
    }
    land.globalCompositeOperation = 'source-over';

    ctx.drawImage(this.landCanvas, 0, 0);
  }

  private drawFireflies(ctx: CanvasRenderingContext2D, time: number): void {
    const sheet = this.sheets.critters;
    const cozy = this.atmosphere.season !== 'winter' ? 1 : 0;
    const alpha = this.night * (1 - this.rain) * cozy;
    if (!sheet || alpha < 0.02) return;
    ctx.globalAlpha = alpha;
    for (const fly of this.fireflies) {
      const x = fly.x + Math.sin(time * 0.7 + fly.phase) * 7;
      const y = fly.y + Math.cos(time * 0.9 + fly.phase * 1.3) * 4;
      const frame = Math.floor(time * 3 + fly.phase) % SPRITE_FRAMES.firefly;
      sheet.draw(ctx, frame, CRITTER_ROW.firefly, x - 8, y - 8);
    }
    ctx.globalAlpha = 1;
  }
}
