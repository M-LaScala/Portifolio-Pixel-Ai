import type { RGB } from '../engine/color';
import type { PixelImage } from '../engine/pixel-image';
import type { BakedSprite } from '../sprites/sprite.model';
import type { LocationId, VillagerId } from './layout';

/** Shared drawing pieces of the world: off-screen canvases, flipped blits and what one frame collects. */

export type HitKind = 'location' | 'cat' | 'tree' | 'sparrow' | 'villager';

/** Something drawn this frame that can be hovered or tapped. Screen-space box, internal pixels. */
export interface Hit {
  kind: HitKind;
  id?: LocationId;
  index?: number;
  villager?: VillagerId;
  x: number;
  y: number;
  w: number;
  h: number;
  img: PixelImage;
  flip: boolean;
}

/** A light source for the night light map (campfire, lamps, windows, lanterns). */
export interface Light {
  x: number;
  y: number;
  r: number;
  color: RGB;
  power: number;
  /** For a lit window: how many sprites had been drawn when it was registered (see WorldEngine.dimHiddenLights). */
  from?: number;
}

/** The emissive pixels of a sprite, drawn over its layer so they stay bright in the dark. */
export interface GlowDraw {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  flip: boolean;
  power: number;
}

export interface SpriteOptions {
  flip?: boolean;
  parallax?: number;
  hit?: Omit<Hit, 'x' | 'y' | 'w' | 'h' | 'img' | 'flip'>;
  glow?: number;
  outline?: boolean;
  /** Bent by the wind: px the top shifts sideways. */
  sway?: number;
}

export interface SpriteBox {
  x: number;
  y: number;
  w: number;
  h: number;
  s: BakedSprite;
}

/**
 * Draws a sprite with its anchor at world (x, y), y relative to the ground line, registering its
 * glows and hit box. Returns the screen-space box.
 */
export type DrawSprite = (
  ctx: CanvasRenderingContext2D,
  id: string,
  frame: number,
  x: number,
  y: number,
  camX: number,
  groundY: number,
  opts?: SpriteOptions
) => SpriteBox;

/** A crisp (no smoothing) off-screen canvas. */
export function canvas2d(w = 1, h = 1): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

/** Draws a canvas at (x, y), mirrored horizontally when `flip` (w is its width). */
export function blit(ctx: CanvasRenderingContext2D, c: HTMLCanvasElement, x: number, y: number, w: number, flip: boolean): void {
  if (!flip) {
    ctx.drawImage(c, x, y);
    return;
  }
  ctx.save();
  ctx.translate(x + w, y);
  ctx.scale(-1, 1);
  ctx.drawImage(c, 0, 0);
  ctx.restore();
}

/**
 * Blits a sprite bent by the wind: it is drawn in bands of rows that shift sideways, the top by
 * `amount` px and the base not at all (positive = to the right, whatever the flip).
 */
export function swayBlit(
  ctx: CanvasRenderingContext2D,
  c: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
  flip: boolean,
  amount: number
): void {
  if (Math.abs(amount) < 0.5) {
    blit(ctx, c, x, y, w, flip);
    return;
  }
  const band = 4;
  for (let row = 0; row < h; row += band) {
    const rows = Math.min(band, h - row);
    const k = 1 - (row + rows / 2) / h;
    const dx = Math.round(amount * k * k);
    if (!flip) {
      ctx.drawImage(c, 0, row, w, rows, x + dx, y + row, w, rows);
    } else {
      ctx.save();
      ctx.translate(x + w + dx, y);
      ctx.scale(-1, 1);
      ctx.drawImage(c, 0, row, w, rows, 0, row, w, rows);
      ctx.restore();
    }
  }
}
