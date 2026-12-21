import { css, mix, multiply } from '../engine/color';
import { mulberry32, periodicFbm } from '../engine/random';
import { loopScreenX } from './layout';
import type { Mood } from './mood';

/** Small world-space particles: dust, sparks, smoke, hearts, splashes, falling leaves... */
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Seconds left / total. */
  life: number;
  max: number;
  color: string;
  /** Optional colour ramp over the particle's life (first = young). */
  ramp?: readonly string[];
  size: number;
  gravity: number;
  drag: number;
  glow: boolean;
  /** Drawn behind the characters (the campfire's flames, sparks and smoke). */
  behind: boolean;
  /** Sideways sway amplitude (leaves, smoke). */
  sway: number;
  phase: number;
  shape: 'dot' | 'heart' | 'leaf' | 'spark';
}

export type ParticleInit = Partial<Particle> & Pick<Particle, 'x' | 'y' | 'color'>;

export class ParticleSystem {
  readonly items: Particle[] = [];
  private readonly cap: number;

  constructor(cap = 600) {
    this.cap = cap;
  }

  emit(p: ParticleInit): void {
    if (this.items.length >= this.cap) this.items.shift();
    const life = p.life ?? 1;
    this.items.push({
      vx: 0,
      vy: 0,
      size: 1,
      gravity: 0,
      drag: 0,
      glow: false,
      behind: false,
      sway: 0,
      phase: Math.random() * Math.PI * 2,
      shape: 'dot',
      ...p,
      life,
      max: p.max ?? life
    });
  }

  update(dt: number, wind: number): void {
    for (const p of this.items) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      if (p.drag) {
        const k = Math.exp(-p.drag * dt);
        p.vx *= k;
        p.vy *= k;
      }
      const airborne = p.shape !== 'leaf' || p.y < 0;
      p.x += (p.vx + (p.sway ? Math.sin(p.phase + p.life * 4) * p.sway : 0) + (airborne && p.shape === 'leaf' ? wind * 18 : 0)) * dt;
      p.y += p.vy * dt;
      if (p.shape === 'leaf' && p.y >= 0 && p.vy !== 0) {
        // Settle on the ground for a moment, then fade.
        p.y = 0;
        p.vx = p.vy = p.sway = 0;
        p.life = Math.min(p.life, 1.6);
        p.max = 2.4;
      }
    }
    let w = 0;
    for (const p of this.items) if (p.life > 0) this.items[w++] = p;
    this.items.length = w;
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, groundY: number, glowPass: boolean, behind = false): void {
    for (const p of this.items) {
      if (p.glow !== glowPass || p.behind !== behind) continue;
      const t = 1 - p.life / p.max;
      const color = p.ramp ? p.ramp[Math.min(p.ramp.length - 1, Math.floor(t * p.ramp.length))] : p.color;
      const x = Math.round(loopScreenX(p.x, camX, ctx.canvas.width));
      const y = Math.round(groundY + p.y);
      ctx.globalAlpha = Math.min(1, (p.life / p.max) * 3);
      ctx.fillStyle = color;
      switch (p.shape) {
        case 'heart':
          ctx.fillRect(x - 2, y - 1, 2, 2);
          ctx.fillRect(x + 1, y - 1, 2, 2);
          ctx.fillRect(x - 1, y + 1, 3, 1);
          ctx.fillRect(x, y + 2, 1, 1);
          ctx.fillRect(x - 2, y, 5, 1);
          break;
        case 'leaf':
          if (Math.sin(p.phase + p.life * 7) > 0) ctx.fillRect(x, y, 2, 1);
          else ctx.fillRect(x, y, 1, 2);
          break;
        case 'spark':
          ctx.fillRect(x, y, 1, 1);
          if (Math.sin(p.phase + p.life * 20) > 0.3) {
            ctx.fillRect(x - 1, y, 3, 1);
            ctx.fillRect(x, y - 1, 1, 3);
          }
          break;
        default:
          ctx.fillRect(x - ((p.size / 2) | 0), y - ((p.size / 2) | 0), p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }
}

interface Drop {
  x: number;
  y: number;
  v: number;
  len: number;
}

interface Flake {
  x: number;
  y: number;
  v: number;
  phase: number;
  size: number;
}

/** A gust streak (or, in winter, a blown snowflake) crossing the screen on a windy day. */
interface Streak {
  x: number;
  y: number;
  v: number;
  len: number;
  life: number;
}

interface Firefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
}

/**
 * Screen-space weather: rain, snow and drifting fog. Positions follow the camera so the weather
 * feels anchored to the world. Splashes are reported back so the engine can add ripples.
 */
export class WeatherSystem {
  private drops: Drop[] = [];
  private flakes: Flake[] = [];
  private streaks: Streak[] = [];
  private gustFlakes = false;
  readonly fireflies: Firefly[] = [];
  private fogTiles: HTMLCanvasElement[] = [];
  private readonly fogTinted: HTMLCanvasElement[] = [];
  private fogKey = '';
  private lastCam = 0;

  constructor() {
    const random = mulberry32(17);
    for (let i = 0; i < 24; i++) {
      this.fireflies.push({ x: random() * 900 - 100, y: -6 - random() * 40, phase: random() * 10, speed: 0.4 + random() * 0.6 });
    }
    this.fogTiles = [0, 1, 2].map((i) => fogTile(300 + i * 7));
  }

  update(
    dt: number,
    mood: Mood,
    w: number,
    h: number,
    groundY: number,
    camX: number,
    reduced: boolean,
    onSplash: (x: number, water: boolean) => void
  ): void {
    const shift = camX - this.lastCam;
    this.lastCam = camX;
    const density = reduced ? 0.35 : 1;

    // Rain
    const wantDrops = Math.round(mood.rain * w * 0.9 * density);
    while (this.drops.length < wantDrops) this.drops.push(this.newDrop(w, h, true));
    if (this.drops.length > wantDrops) this.drops.length = wantDrops;
    const slant = mood.wind * 0.35;
    for (const d of this.drops) {
      d.y += d.v * dt;
      d.x += d.v * slant * dt - shift;
      const floor = groundY + 2 + ((d.x * 7) % 1) * (h - groundY);
      if (d.y > floor) {
        if (Math.random() < 0.25) onSplash(d.x + camX, d.y > groundY + 14);
        Object.assign(d, this.newDrop(w, h, false));
      }
      if (d.x < -10) d.x += w + 20;
      else if (d.x > w + 10) d.x -= w + 20;
    }

    // Snow
    const wantFlakes = Math.round(mood.snow * w * 0.7 * density);
    while (this.flakes.length < wantFlakes) this.flakes.push(this.newFlake(w, h, true));
    if (this.flakes.length > wantFlakes) this.flakes.length = wantFlakes;
    for (const f of this.flakes) {
      // A blizzard (snow above 1) falls faster and blows sideways harder.
      const storm = Math.max(0, mood.snow - 1);
      f.y += f.v * (1 + storm) * dt;
      f.x += (Math.sin(f.phase + f.y * 0.05) * 6 + mood.wind * (22 + storm * 30)) * dt - shift;
      if (f.y > groundY + 4 + (f.phase % 1) * (h - groundY)) Object.assign(f, this.newFlake(w, h, false));
      if (f.x < -4) f.x += w + 8;
      else if (f.x > w + 4) f.x -= w + 8;
    }

    // Wind: fast horizontal streaks in strong wind; in winter, snowflakes blown on a diagonal.
    this.gustFlakes = mood.frozen > 0.5;
    const wantStreaks = mood.wind < 0.5 ? 0 : Math.round((mood.wind - 0.4) * w * (this.gustFlakes ? 0.35 : 0.08) * density);
    while (this.streaks.length < wantStreaks) this.streaks.push(this.newStreak(w, groundY, true));
    if (this.streaks.length > wantStreaks) this.streaks.length = wantStreaks;
    for (const s of this.streaks) {
      s.x += s.v * dt - shift;
      if (this.gustFlakes) s.y += s.v * 0.3 * dt;
      s.life -= dt;
      if (s.life <= 0 || s.x > w + 12 || s.y > groundY + 6) Object.assign(s, this.newStreak(w, groundY, false));
      else if (s.x < -12) s.x += w + 24;
    }

    for (const fly of this.fireflies) fly.phase += dt * fly.speed;
  }

  drawWind(ctx: CanvasRenderingContext2D): void {
    if (!this.streaks.length) return;
    if (this.gustFlakes) {
      ctx.fillStyle = '#ffffff';
      for (const s of this.streaks) {
        ctx.globalAlpha = 0.85;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
        ctx.globalAlpha = 0.35;
        ctx.fillRect(Math.round(s.x) - 2, Math.round(s.y) - 1, 2, 1);
      }
    } else {
      ctx.fillStyle = '#eef3f8';
      for (const s of this.streaks) {
        ctx.globalAlpha = 0.3 * Math.min(1, s.life * 2);
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.len, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  private newStreak(w: number, groundY: number, anywhere: boolean): Streak {
    return {
      x: anywhere ? Math.random() * w : -10 - Math.random() * 60,
      y: 8 + Math.random() * (groundY - 2),
      v: 150 + Math.random() * 110,
      len: 4 + Math.floor(Math.random() * 6),
      life: 0.8 + Math.random() * 1.6
    };
  }

  drawRain(ctx: CanvasRenderingContext2D, mood: Mood): void {
    if (!this.drops.length) return;
    const slant = mood.wind * 0.35;
    ctx.fillStyle = '#c8d8f0';
    ctx.globalAlpha = 0.5;
    for (const d of this.drops) {
      for (let i = 0; i < d.len; i++) ctx.fillRect(Math.round(d.x - slant * i), Math.round(d.y - i), 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  drawSnow(ctx: CanvasRenderingContext2D, groundY: number, h: number): void {
    if (!this.flakes.length) return;
    ctx.fillStyle = '#ffffff';
    for (const f of this.flakes) {
      // A flake ends on the ground or out on the lake, where it melts away instead of sinking in.
      const floor = groundY + 4 + (f.phase % 1) * (h - groundY);
      const melt = Math.min(1, Math.max(0, (floor - f.y) / 8));
      ctx.globalAlpha = (f.size > 1 ? 0.95 : 0.7) * melt;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
    }
    ctx.globalAlpha = 1;
  }

  /** Fireflies live in world space around the camera; drawn in the glow pass. */
  drawFireflies(ctx: CanvasRenderingContext2D, amount: number, camX: number, w: number, groundY: number): void {
    if (amount < 0.01) return;
    for (const fly of this.fireflies) {
      const span = w + 200;
      const baseX = ((((fly.x - camX * 0.15) % span) + span) % span) - 100;
      const x = Math.round(baseX + Math.sin(fly.phase * 1.3) * 14);
      const y = Math.round(groundY + fly.y + Math.sin(fly.phase * 2.1) * 6);
      const pulse = Math.max(0, Math.sin(fly.phase * 3));
      ctx.globalAlpha = amount * (0.25 + pulse * 0.75);
      ctx.fillStyle = '#e8ff8a';
      ctx.fillRect(x, y, 1, 1);
      ctx.globalAlpha = amount * pulse * 0.35;
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
    ctx.globalAlpha = 1;
  }

  drawFog(ctx: CanvasRenderingContext2D, mood: Mood, w: number, groundY: number, time: number, camX: number): void {
    if (mood.fog < 0.02) return;
    // Fog takes the colour of the haze, darkened by the time of day, but never as dark as the
    // scene around it: at night it reads as pale mist instead of vanishing into the dark.
    const key = css(multiply(mix(mood.haze, [236, 240, 246], 0.55), mix(mood.ambient, [255, 255, 255], 0.45)));
    if (key !== this.fogKey) {
      this.fogKey = key;
      this.fogTiles.forEach((tile, i) => {
        const c = this.fogTinted[i] ?? document.createElement('canvas');
        c.width = tile.width;
        c.height = tile.height;
        const g = c.getContext('2d')!;
        g.globalCompositeOperation = 'copy';
        g.drawImage(tile, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = key;
        g.fillRect(0, 0, c.width, c.height);
        g.globalCompositeOperation = 'source-over';
        this.fogTinted[i] = c;
      });
    }
    // Two slow bands: one at the height of the treetops, one along the ground. The tiles are
    // dithered, so the mist has stepped edges instead of a smooth gradient.
    const bands = [
      { y: groundY - 44, speed: 3, parallax: 0.4, alpha: 0.5 },
      // Low around the feet: the characters stay readable through it.
      { y: groundY + 4, speed: -5, parallax: 1, alpha: 0.5 }
    ];
    bands.forEach((band, i) => {
      const tile = this.fogTinted[i];
      const offset = Math.round(((time * band.speed + camX * band.parallax) % tile.width) + tile.width) % tile.width;
      ctx.globalAlpha = mood.fog * band.alpha;
      for (let x = -offset; x < w; x += tile.width) ctx.drawImage(tile, x, Math.round(band.y - tile.height / 2));
    });
    ctx.globalAlpha = 1;
  }

  private newDrop(w: number, h: number, anywhere: boolean): Drop {
    return {
      x: Math.random() * (w + 20) - 10,
      y: anywhere ? Math.random() * h : -Math.random() * 30,
      v: 210 + Math.random() * 90,
      len: 3 + Math.floor(Math.random() * 3)
    };
  }

  private newFlake(w: number, h: number, anywhere: boolean): Flake {
    return {
      x: Math.random() * (w + 8) - 4,
      y: anywhere ? Math.random() * h : -Math.random() * 20,
      v: 12 + Math.random() * 16,
      phase: Math.random() * 100,
      size: Math.random() < 0.2 ? 2 : 1
    };
  }
}

const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16));

/**
 * A wispy, dithered fog band that tiles horizontally: thickest in the middle, thinning over many rows
 * to nothing, and rising and falling along its length so it never reads as a straight stripe.
 */
function fogTile(seed: number): HTMLCanvasElement {
  const W = 320;
  const H = 56;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e6ecf2';
  for (let x = 0; x < W; x++) {
    const thickness = (0.35 + periodicFbm(x, W, 70, 3, seed) * 0.65) * H * 0.9;
    const middle = H / 2 + (periodicFbm(x, W, 110, 2, seed + 41) - 0.5) * H * 0.35;
    for (let y = 0; y < H; y++) {
      const d = Math.abs(y - middle) / Math.max(1, thickness / 2);
      if (d > 1) continue;
      // Dense only near the middle; the edges are a long, sparse fade.
      const level = (1 - d) ** 1.6;
      if (level * 1.2 > BAYER4[y % 4][x % 4]) ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}
