import { Atmosphere, Season, WeatherEvent } from '../../../core/atmosphere/atmosphere.types';
import { StageRenderer } from '../../../core/sprites/pixel-stage';
import { LEAF_ROW, RAIN_ROW, SPRITE_FRAMES, SpriteSheets } from '../../../core/sprites/sprite-atlas';

const FADE_SECONDS = 0.8;
const PARTICLE_TYPES = ['rain', 'snow', 'leaves', 'sun'] as const;
type ParticleType = (typeof PARTICLE_TYPES)[number];

interface Drop {
  x: number;
  y: number;
  vy: number;
  variant: number;
  landY: number;
}

interface Splash {
  x: number;
  y: number;
  age: number;
}

interface Flake {
  x: number;
  y: number;
  vy: number;
  variant: number;
  phase: number;
  sway: number;
  freq: number;
}

interface Leaf {
  x: number;
  y: number;
  vy: number;
  vx: number;
  row: number;
  phase: number;
  sway: number;
}

const LEAF_ROWS: Record<Season, number[]> = {
  spring: [LEAF_ROW.green, LEAF_ROW.petal, LEAF_ROW.petal],
  summer: [LEAF_ROW.green, LEAF_ROW.yellow],
  autumn: [LEAF_ROW.orange, LEAF_ROW.red, LEAF_ROW.yellow],
  winter: [LEAF_ROW.orange]
};

const approach = (current: number, target: number, step: number) =>
  current + Math.max(-step, Math.min(step, target - current));

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Draws the viewport-wide weather particles (rain, snow, falling leaves, sun glow) from sprites. */
export class WeatherRenderer implements StageRenderer {
  private atmosphere: Atmosphere = { time: 'day', season: 'spring', weather: 'clear' };
  private width = 0;
  private height = 0;
  private snap = true;
  private readonly fade: Record<ParticleType, number> = { rain: 0, snow: 0, leaves: 0, sun: 0 };

  private drops: Drop[] = [];
  private splashes: Splash[] = [];
  private flakes: Flake[] = [];
  private leaves: Leaf[] = [];

  constructor(private readonly sheets: SpriteSheets) {}

  setAtmosphere(atmosphere: Atmosphere): void {
    const seasonChanged = atmosphere.season !== this.atmosphere.season;
    this.atmosphere = atmosphere;
    if (seasonChanged) for (const leaf of this.leaves) leaf.row = this.pickLeafRow();
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    const rand = Math.random;

    this.drops = Array.from({ length: clamp(Math.round(width / 3.5), 40, 140) }, () => this.newDrop(true));
    this.splashes = [];

    this.flakes = Array.from({ length: clamp(Math.round(width / 5), 30, 110) }, () => ({
      x: rand() * width,
      y: rand() * height,
      vy: 12 + rand() * 24,
      variant: rand() < 0.5 ? 0 : rand() < 0.5 ? 1 : rand() < 0.6 ? 2 : 3,
      phase: rand() * Math.PI * 2,
      sway: 3 + rand() * 7,
      freq: 0.5 + rand()
    }));

    this.leaves = Array.from({ length: clamp(Math.round(width / 12), 12, 45) }, () => ({
      x: rand() * width,
      y: rand() * height,
      vy: 16 + rand() * 22,
      vx: 6 + rand() * 14,
      row: this.pickLeafRow(),
      phase: rand() * Math.PI * 2,
      sway: 4 + rand() * 8
    }));
  }

  draw(ctx: CanvasRenderingContext2D, time: number, dt: number): void {
    if (!this.width) return;
    const step = this.snap ? 1 : dt / FADE_SECONDS;
    this.snap = false;

    let anything = false;
    for (const type of PARTICLE_TYPES) {
      this.fade[type] = approach(this.fade[type], this.isActive(type, this.atmosphere.weather) ? 1 : 0, step);
      anything ||= this.fade[type] > 0.01;
    }

    ctx.clearRect(0, 0, this.width, this.height);
    if (!anything) return;

    if (this.fade.sun > 0.01) this.drawSunGlow(ctx);
    if (this.fade.rain > 0.01) this.drawRain(ctx, dt);
    if (this.fade.snow > 0.01) this.drawSnow(ctx, time, dt);
    if (this.fade.leaves > 0.01) this.drawLeaves(ctx, time, dt);
    ctx.globalAlpha = 1;
  }

  private isActive(type: ParticleType, weather: WeatherEvent): boolean {
    return type === 'rain' ? weather === 'rain' : type === 'snow' ? weather === 'snow' : type === 'leaves' ? weather === 'leaves' : weather === 'sun';
  }

  private pickLeafRow(): number {
    const rows = LEAF_ROWS[this.atmosphere.season];
    return rows[Math.floor(Math.random() * rows.length)];
  }

  private newDrop(initial: boolean): Drop {
    return {
      x: Math.floor(Math.random() * this.width),
      y: initial ? Math.random() * this.height : -16 - Math.random() * this.height * 0.3,
      vy: 220 + Math.random() * 120,
      variant: Math.floor(Math.random() * SPRITE_FRAMES.rainDrops),
      landY: this.height - Math.random() * this.height * 0.12
    };
  }

  // Stacked, stepped rings keep the sun glow crisp and pixel-aligned instead of a smooth gradient.
  private drawSunGlow(ctx: CanvasRenderingContext2D): void {
    const rings = 6;
    const radius = Math.min(this.width * 0.55, 220);
    const cx = Math.round(this.width * 0.94);
    const cy = 8;
    ctx.fillStyle = '#ffd166';
    ctx.globalAlpha = 0.035 * this.fade.sun;
    for (let ring = 0; ring < rings; ring++) {
      const r = radius * (1 - ring / rings);
      for (let y = -Math.floor(r); y <= r; y++) {
        const py = cy + y;
        if (py < 0 || py >= this.height) continue;
        const half = Math.floor(Math.sqrt(r * r - y * y));
        ctx.fillRect(cx - half, py, half * 2, 1);
      }
    }
  }

  private drawRain(ctx: CanvasRenderingContext2D, dt: number): void {
    const sheet = this.sheets.rain;
    if (!sheet) return;
    ctx.globalAlpha = 0.8 * this.fade.rain;
    for (let i = 0; i < this.drops.length; i++) {
      const drop = this.drops[i];
      drop.y += drop.vy * dt;
      if (drop.y >= drop.landY) {
        if (this.splashes.length < 80) this.splashes.push({ x: drop.x, y: drop.landY, age: 0 });
        this.drops[i] = this.newDrop(false);
        continue;
      }
      sheet.draw(ctx, drop.variant, RAIN_ROW.drop, drop.x - 8, drop.y - 14);
    }

    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const splash = this.splashes[i];
      splash.age += dt;
      const frame = Math.floor(splash.age / 0.07);
      if (frame >= SPRITE_FRAMES.splash) {
        this.splashes.splice(i, 1);
        continue;
      }
      sheet.draw(ctx, frame, RAIN_ROW.splash, splash.x - 8, splash.y - 14);
    }
  }

  private drawSnow(ctx: CanvasRenderingContext2D, time: number, dt: number): void {
    const sheet = this.sheets.snow;
    if (!sheet) return;
    ctx.globalAlpha = 0.9 * this.fade.snow;
    for (const flake of this.flakes) {
      flake.y += flake.vy * dt;
      if (flake.y > this.height + 8) {
        flake.y = -8;
        flake.x = Math.random() * this.width;
      }
      const x = flake.x + Math.sin(time * flake.freq + flake.phase) * flake.sway;
      sheet.draw(ctx, flake.variant, 0, x - 4, flake.y - 4);
    }
  }

  private drawLeaves(ctx: CanvasRenderingContext2D, time: number, dt: number): void {
    const sheet = this.sheets.leaves;
    if (!sheet) return;
    ctx.globalAlpha = this.fade.leaves;
    for (const leaf of this.leaves) {
      leaf.y += leaf.vy * dt;
      leaf.x += leaf.vx * dt;
      if (leaf.y > this.height + 8 || leaf.x > this.width + 8) {
        leaf.y = -8;
        leaf.x = Math.random() * this.width - 20;
      }
      const x = leaf.x + Math.sin(time * 1.4 + leaf.phase) * leaf.sway;
      const y = leaf.y + Math.cos(time * 2.2 + leaf.phase) * 2;
      const frame = Math.floor(time * 6 + leaf.phase * 2) % SPRITE_FRAMES.leaf;
      sheet.draw(ctx, frame, leaf.row, x - 4, y - 4);
    }
  }
}
