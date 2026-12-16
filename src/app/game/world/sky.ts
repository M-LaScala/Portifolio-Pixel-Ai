import { RGB, css, mix } from '../engine/color';
import { bayer, hash2, mulberry32 } from '../engine/random';
import type { BakedSprite } from '../sprites/sprite.model';
import type { Mood } from './mood';

/**
 * Sky renderer: dithered gradient, stars, sun, moon, aurora, shooting stars and lightning bolts.
 * Everything is drawn in screen space (the sky barely moves with the camera).
 */

interface Star {
  x: number;
  y: number;
  phase: number;
  big: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface Bolt {
  points: [number, number][];
  life: number;
}

const BANDS = 14;

export class SkyRenderer {
  private gradient?: HTMLCanvasElement;
  private gradientKey = '';
  private stars: Star[] = [];
  private shooting: ShootingStar[] = [];
  private bolts: Bolt[] = [];
  private flash = 0;
  aurora = 0;

  constructor() {
    const random = mulberry32(5);
    this.stars = Array.from({ length: 140 }, () => ({
      x: random(),
      y: Math.pow(random(), 1.4),
      phase: random() * Math.PI * 2,
      big: random() < 0.08
    }));
  }

  get flashLevel(): number {
    return this.flash;
  }

  /** A star crosses the sky from roughly (x, y) in screen pixels. */
  shootingStar(x: number, y: number, w: number): void {
    const dir = x < w / 2 ? 1 : -1;
    this.shooting.push({ x, y, vx: dir * (140 + Math.random() * 60), vy: 55 + Math.random() * 30, life: 1 });
  }

  /** Lightning bolt somewhere across the sky; returns nothing, the flash fades by itself. */
  lightning(w: number, groundY: number, intensity = 1): void {
    const points: [number, number][] = [];
    let x = w * (0.15 + Math.random() * 0.7);
    let y = 0;
    const end = groundY * (0.55 + Math.random() * 0.3);
    while (y < end) {
      points.push([x, y]);
      x += (Math.random() - 0.5) * 14;
      y += 4 + Math.random() * 8;
    }
    points.push([x, end]);
    this.bolts.push({ points, life: 1 });
    this.flash = Math.max(this.flash, intensity);
  }

  update(dt: number): void {
    this.flash = Math.max(0, this.flash - dt * 3.2);
    for (const s of this.shooting) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 0.9;
    }
    this.shooting = this.shooting.filter((s) => s.life > 0);
    for (const b of this.bolts) b.life -= dt * 4;
    this.bolts = this.bolts.filter((b) => b.life > 0);
  }

  /** `sun` and `moon` are their sprites (scenery.sun / scenery.moon); only their glow is drawn here. */
  draw(ctx: CanvasRenderingContext2D, mood: Mood, w: number, skyH: number, time: number, camX: number, sun: BakedSprite, moon: BakedSprite): void {
    this.drawGradient(ctx, mood, w, skyH);
    if (mood.stars > 0.01) this.drawStars(ctx, mood, w, skyH, time, camX);
    if (this.aurora > 0.01) this.drawAurora(ctx, w, skyH, time);
    if (mood.moon > 0.01) this.drawMoon(ctx, mood, w, skyH, moon);
    if (mood.sun > 0.01) this.drawSun(ctx, mood, w, skyH, time, sun);
    for (const s of this.shooting) this.drawShootingStar(ctx, s);
  }

  /** Bolts are drawn after the clouds so they appear to come out of them. */
  drawBolts(ctx: CanvasRenderingContext2D): void {
    for (const bolt of this.bolts) {
      ctx.globalAlpha = Math.min(1, bolt.life * 1.5);
      ctx.fillStyle = '#e8f0ff';
      for (let i = 0; i < bolt.points.length - 1; i++) {
        const [x0, y0] = bolt.points[i];
        const [x1, y1] = bolt.points[i + 1];
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let s = 0; s <= steps; s++) {
          ctx.fillRect(Math.round(x0 + ((x1 - x0) * s) / steps), Math.round(y0 + ((y1 - y0) * s) / steps), 1, 1);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawGradient(ctx: CanvasRenderingContext2D, mood: Mood, w: number, h: number): void {
    const key = `${h}|${css(mood.skyTop)}|${css(mood.skyMid)}|${css(mood.skyLow)}`;
    if (key !== this.gradientKey || !this.gradient) {
      this.gradientKey = key;
      const canvas = this.gradient ?? document.createElement('canvas');
      canvas.width = 4;
      canvas.height = Math.max(1, h);
      const g = canvas.getContext('2d')!;
      const colorAt = (t: number): RGB =>
        t < 0.55 ? mix(mood.skyTop, mood.skyMid, t / 0.55) : mix(mood.skyMid, mood.skyLow, (t - 0.55) / 0.45);
      for (let y = 0; y < h; y++) {
        const t = (y / Math.max(1, h - 1)) * (BANDS - 1);
        const band = Math.floor(t);
        const frac = t - band;
        for (let x = 0; x < 4; x++) {
          const b = frac > bayer(x, y) ? band + 1 : band;
          g.fillStyle = css(colorAt(Math.min(1, b / (BANDS - 1))));
          g.fillRect(x, y, 1, 1);
        }
      }
      this.gradient = canvas;
    }
    const pattern = ctx.createPattern(this.gradient, 'repeat-x');
    if (!pattern) return;
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
  }

  private drawStars(ctx: CanvasRenderingContext2D, mood: Mood, w: number, h: number, time: number, camX: number): void {
    for (const star of this.stars) {
      const x = Math.round((((star.x * w * 1.6 - camX * 0.02) % w) + w) % w);
      const y = Math.round(star.y * h * 0.8);
      const twinkle = 0.55 + 0.45 * Math.sin(time * 2.2 + star.phase);
      ctx.globalAlpha = mood.stars * twinkle;
      ctx.fillStyle = star.big ? '#fff6d8' : '#cfd8ff';
      ctx.fillRect(x, y, 1, 1);
      if (star.big && twinkle > 0.8) {
        ctx.globalAlpha = mood.stars * (twinkle - 0.6);
        ctx.fillRect(x - 1, y, 3, 1);
        ctx.fillRect(x, y - 1, 1, 3);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawSun(ctx: CanvasRenderingContext2D, mood: Mood, w: number, h: number, time: number, sprite: BakedSprite): void {
    const cx = Math.round(mood.bodyX * w);
    const cy = Math.round(mood.bodyY * h);
    const warm = mood.bodyY > 0.6;
    // Dithered halo rings.
    for (let r = 22; r >= 10; r -= 4) {
      ctx.globalAlpha = mood.sun * (0.08 + (22 - r) * 0.012);
      ctx.fillStyle = warm ? '#ffcf7a' : '#fff6c8';
      disc(ctx, cx, cy, r + Math.sin(time * 1.4 + r) * 0.6);
    }
    ctx.globalAlpha = mood.sun;
    const frame = sprite.frames[warm ? Math.min(1, sprite.frames.length - 1) : 0];
    ctx.drawImage(frame, cx - sprite.ax, cy - sprite.ay);
    ctx.globalAlpha = 1;
  }

  private drawMoon(ctx: CanvasRenderingContext2D, mood: Mood, w: number, h: number, sprite: BakedSprite): void {
    const cx = Math.round(mood.bodyX * w);
    const cy = Math.round(mood.bodyY * h);
    ctx.globalAlpha = mood.moon * 0.12;
    ctx.fillStyle = '#cfe0ff';
    disc(ctx, cx, cy, 16);
    ctx.globalAlpha = mood.moon * 0.18;
    disc(ctx, cx, cy, 11);
    ctx.globalAlpha = mood.moon;
    ctx.drawImage(sprite.frames[0], cx - sprite.ax, cy - sprite.ay);
    ctx.globalAlpha = 1;
  }

  private drawAurora(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
    for (let x = 0; x < w; x++) {
      const wave = Math.sin(x * 0.035 + time * 0.6) * 10 + Math.sin(x * 0.011 - time * 0.3) * 14;
      const top = Math.round(h * 0.12 + wave);
      const len = Math.round(18 + 14 * Math.sin(x * 0.05 + time));
      for (let y = 0; y < len; y += 1) {
        const t = y / len;
        if (hash2(x, y + Math.floor(time * 8), 3) > 1 - t) continue;
        ctx.globalAlpha = this.aurora * (1 - t) * 0.5;
        ctx.fillStyle = t < 0.35 ? '#8affc8' : t < 0.7 ? '#4ad6a0' : '#a070ff';
        ctx.fillRect(x, top + y, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawShootingStar(ctx: CanvasRenderingContext2D, s: ShootingStar): void {
    const len = 14;
    const speed = Math.hypot(s.vx, s.vy);
    for (let i = 0; i < len; i++) {
      ctx.globalAlpha = Math.min(1, s.life * 1.4) * (1 - i / len);
      ctx.fillStyle = i < 2 ? '#ffffff' : '#ffe9a0';
      ctx.fillRect(Math.round(s.x - (s.vx / speed) * i), Math.round(s.y - (s.vy / speed) * i), 1, 1);
    }
    ctx.globalAlpha = 1;
  }
}

/** Filled pixel circle. */
export function disc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  const rr = r * r;
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    const half = Math.floor(Math.sqrt(Math.max(0, rr - dy * dy)));
    ctx.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2 + 1, 1);
  }
}
