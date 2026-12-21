import { css, hex, mix, multiply } from '../engine/color';
import { hash2 } from '../engine/random';
import { canvas2d } from './draw';
import { loopScreenX } from './layout';
import { GROUND_DEPTH } from './terrain';
import type { Mood } from './mood';

interface Ripple {
  x: number;
  depth: number;
  r: number;
  max: number;
  life: number;
}

/**
 * The lake under the ground line: it mirrors the scene with a wobble, shimmers, freezes in winter
 * and ripples where fish, raindrops and taps touch it.
 */
export class Lake {
  private ripples: Ripple[] = [];
  /** Snapshot of the frame the lake mirrors (copying the canvas onto itself row by row is very slow). */
  private readonly mirror = canvas2d()[1];

  get rippleCount(): number {
    return this.ripples.length;
  }

  resize(W: number, H: number): void {
    this.mirror.canvas.width = W;
    this.mirror.canvas.height = H;
    this.mirror.imageSmoothingEnabled = false;
  }

  /** A ring spreading on the water at map x, `depth` px below the waterline. */
  ripple(x: number, depth: number, max = 10): void {
    this.ripples.push({ x, depth, r: 1, max, life: 1 });
  }

  update(dt: number): void {
    for (const r of this.ripples) {
      r.r += dt * 14;
      r.life -= dt * 0.9;
    }
    this.ripples = this.ripples.filter((r) => r.life > 0 && r.r < r.max);
  }

  /** Paints the lake from `waterTop` down, mirroring what `scene` holds above it. */
  draw(
    ctx: CanvasRenderingContext2D,
    scene: HTMLCanvasElement,
    m: Mood,
    camX: number,
    waterTop: number,
    W: number,
    H: number,
    time: number
  ): void {
    const depth = H - waterTop;
    if (depth <= 0) return;
    const frozen = m.frozen > 0.5;
    const rough = 0.6 + Math.abs(m.wind) * 1.2 + m.rain * 0.8;
    ctx.fillStyle = css(multiply(m.water, m.ambient));
    ctx.fillRect(0, waterTop, W, depth);
    // Mirror the scene row by row, with a sine wobble that grows with depth. The rows are read from one
    // snapshot: reading each row from the canvas being drawn on makes the browser copy the whole canvas
    // every time, which made the lake take most of the frame on tall (phone) screens.
    const squash = Math.min(0.9, (waterTop - 1) / depth);
    const mirror = this.mirror;
    mirror.globalCompositeOperation = 'copy';
    mirror.drawImage(scene, 0, 0);
    mirror.globalCompositeOperation = 'source-over';
    for (let i = 0; i < depth; i++) {
      const sy = waterTop - 1 - Math.floor(i * squash);
      if (sy < 0) break;
      const wave = frozen
        ? 0
        : Math.round(Math.sin(i * 0.55 + time * 2.4 + Math.sin(i * 0.13 + time) * 1.5) * Math.min(3, rough * (0.3 + i / 40)));
      ctx.drawImage(mirror.canvas, 0, sy, W, 1, wave, waterTop + i, W, 1);
    }
    // Tint and depth fade
    const tint = multiply(frozen ? hex('#d6e8f4') : m.water, m.ambient);
    // Ice is matte: it only keeps a faint ghost of the scene, where open water mirrors it.
    ctx.globalAlpha = frozen ? 0.74 : 0.34;
    ctx.fillStyle = css(tint);
    ctx.fillRect(0, waterTop, W, depth);
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.07 * (i + 1);
      ctx.fillStyle = '#0a0e1c';
      ctx.fillRect(0, waterTop + Math.round(depth * (0.45 + i * 0.14)), W, depth);
    }
    ctx.globalAlpha = 1;

    // The bank's own reflection, right under the shore, is pushed darker and bluer than the bank: at the
    // same value they read as two banks stacked before the water. It fades out over its last rows.
    const bank = Math.round(GROUND_DEPTH / Math.max(0.3, squash));
    ctx.fillStyle = css(multiply(hex('#1c3048'), m.ambient));
    for (let i = 0; i < bank + 4 && i < depth; i++) {
      ctx.globalAlpha = 0.42 * Math.min(1, (bank + 4 - i) / 6);
      ctx.fillRect(0, waterTop + i, W, 1);
    }

    // Shoreline highlight: a line of light where the water meets the bank
    ctx.fillStyle = css(mix(m.skyLow, [255, 255, 255], 0.5));
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, waterTop, W, 1);

    if (frozen) {
      // Cracks and frost on the ice
      ctx.fillStyle = '#ffffff';
      for (let x = 0; x < W; x++) {
        const wx = x + camX;
        const h = hash2(Math.floor(wx / 3), 0, 81);
        if (h < 0.05) {
          const row = waterTop + 2 + Math.floor(hash2(wx, 1, 81) * (depth - 4));
          ctx.globalAlpha = 0.45;
          ctx.fillRect(x, row, 2 + Math.floor(h * 60), 1);
        } else if (h > 0.97) {
          ctx.globalAlpha = 0.6;
          ctx.fillRect(x, waterTop + 1 + Math.floor(hash2(wx, 2, 81) * depth), 1, 1);
        }
      }
    } else {
      // Shimmering highlights
      ctx.fillStyle = css(mix(m.skyLow, [255, 255, 255], 0.55));
      for (let i = 0; i < 46; i++) {
        const span = W + 40;
        const baseX = hash2(i, 0, 91) * span * 3;
        const x = Math.round((((baseX - camX) % span) + span) % span) - 20;
        const row = waterTop + 2 + Math.floor(hash2(i, 1, 91) * (depth - 3));
        const pulse = Math.sin(time * (1 + hash2(i, 2, 91) * 2) + i);
        if (pulse < 0.35) continue;
        ctx.globalAlpha = (pulse - 0.35) * 0.55;
        ctx.fillRect(x, row, 2 + Math.floor(hash2(i, 3, 91) * 5), 1);
      }
    }
    ctx.globalAlpha = 1;

    // Ripples
    ctx.fillStyle = '#e8f4ff';
    for (const r of this.ripples) {
      const cx = loopScreenX(r.x, camX, W);
      const cy = waterTop + r.depth;
      ctx.globalAlpha = Math.max(0, r.life) * 0.7;
      const steps = Math.max(8, Math.round(r.r * 3));
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        ctx.fillRect(Math.round(cx + Math.cos(a) * r.r), Math.round(cy + Math.sin(a) * r.r * 0.3), 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
}
