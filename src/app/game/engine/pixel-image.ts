import { RGB, hex, pack } from './color';

/**
 * A tiny in-memory bitmap used to author sprites before they become canvases.
 * Pixels are packed RGBA (ImageData layout); a parallel `glow` mask marks emissive pixels
 * (windows, flames, fireflies...) that stay bright at night.
 */
export class PixelImage {
  readonly px: Uint32Array;
  readonly glow: Uint8Array;

  constructor(
    readonly w: number,
    readonly h: number
  ) {
    this.px = new Uint32Array(w * h);
    this.glow = new Uint8Array(w * h);
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  set(x: number, y: number, color: string | RGB | number, glow = false): void {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.inside(x, y)) return;
    const i = y * this.w + x;
    this.px[i] = typeof color === 'number' ? color : pack(typeof color === 'string' ? hex(color) : color);
    this.glow[i] = glow ? 1 : 0;
  }

  clear(x: number, y: number): void {
    if (!this.inside(x, y)) return;
    const i = y * this.w + x;
    this.px[i] = 0;
    this.glow[i] = 0;
  }

  get(x: number, y: number): number {
    return this.inside(x, y) ? this.px[y * this.w + x] : 0;
  }

  opaque(x: number, y: number): boolean {
    return this.inside(x, y) && this.px[y * this.w + x] >>> 24 > 0;
  }

  isGlow(x: number, y: number): boolean {
    return this.inside(x, y) && this.glow[y * this.w + x] === 1;
  }

  rect(x: number, y: number, w: number, h: number, color: string | RGB): void {
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) this.set(x + xx, y + yy, color);
  }

  /** Bresenham line with an optional square brush size. */
  line(x0: number, y0: number, x1: number, y1: number, color: string | RGB, size = 1): void {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    const half = Math.floor((size - 1) / 2);
    for (;;) {
      if (size <= 1) this.set(x0, y0, color);
      else this.rect(x0 - half, y0 - half, size, size, color);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  hasGlow(): boolean {
    return this.glow.some((g) => g === 1);
  }

  toCanvas(onlyGlow = false): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = this.w;
    canvas.height = this.h;
    const ctx = canvas.getContext('2d')!;
    const data = ctx.createImageData(this.w, this.h);
    const view = new Uint32Array(data.data.buffer);
    if (onlyGlow) {
      for (let i = 0; i < this.px.length; i++) view[i] = this.glow[i] ? this.px[i] : 0;
    } else {
      view.set(this.px);
    }
    ctx.putImageData(data, 0, 0);
    return canvas;
  }

  static fromCanvas(source: CanvasImageSource, sx: number, sy: number, w: number, h: number): PixelImage {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(source, sx, sy, w, h, 0, 0, w, h);
    const img = new PixelImage(w, h);
    img.px.set(new Uint32Array(ctx.getImageData(0, 0, w, h).data.buffer));
    return img;
  }
}
