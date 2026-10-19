import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Season, SEASONS } from '../atmosphere/atmosphere.types';

/**
 * Grid layout of every sprite sheet in public/assets/sprites.
 * Swap any PNG for your own art as long as the cell size and the column/row meaning stay the same.
 */
export const SHEET_DEFS = {
  sun: { url: 'assets/sprites/sun.png', cellW: 32, cellH: 32 }, // cols: 4 animation frames
  moon: { url: 'assets/sprites/moon.png', cellW: 32, cellH: 32 }, // cols: 2 frames
  stars: { url: 'assets/sprites/stars.png', cellW: 8, cellH: 8 }, // cols: 4 twinkle frames, rows: white / warm
  clouds: { url: 'assets/sprites/clouds.png', cellW: 64, cellH: 32 }, // cols: 3 shapes, rows: day / night / rain
  rain: { url: 'assets/sprites/rain.png', cellW: 16, cellH: 16 }, // row 0: 3 drops, row 1: 4 splash frames
  snow: { url: 'assets/sprites/snow.png', cellW: 8, cellH: 8 }, // cols: 4 flake sizes
  leaves: { url: 'assets/sprites/leaves.png', cellW: 8, cellH: 8 }, // cols: 4 spin frames, rows: colours
  trees: { url: 'assets/sprites/trees.png', cellW: 48, cellH: 64 }, // cols: oak x2 / pine x2 sway frames, rows: seasons
  ground: { url: 'assets/sprites/ground.png', cellW: 16, cellH: 16 }, // cols: grass top / dirt / decor, rows: seasons
  hills: { url: 'assets/sprites/hills.png', cellW: 128, cellH: 48 }, // cols: far / near (tileable), rows: seasons
  critters: { url: 'assets/sprites/critters.png', cellW: 16, cellH: 16 } // row 0: bird x4, row 1: firefly x4
} as const;

export type SheetName = keyof typeof SHEET_DEFS;

export const SPRITE_FRAMES = {
  sun: 4,
  moon: 2,
  stars: 4,
  rainDrops: 3,
  splash: 4,
  snow: 4,
  leaf: 4,
  bird: 4,
  firefly: 4
} as const;

export const CLOUD_SHAPES = 3;
export const CLOUD_ROW = { day: 0, night: 1, rain: 2 } as const;
export const RAIN_ROW = { drop: 0, splash: 1 } as const;
export const LEAF_ROW = { green: 0, orange: 1, red: 2, yellow: 3, petal: 4 } as const;
export const TREE_COL = { oak: 0, pine: 2 } as const;
export const GROUND_COL = { top: 0, fill: 1, decor: 2 } as const;
export const HILL_COL = { far: 0, near: 1 } as const;
export const CRITTER_ROW = { bird: 0, firefly: 1 } as const;

export function seasonRow(season: Season): number {
  return SEASONS.indexOf(season);
}

export class SpriteSheet {
  constructor(
    readonly image: HTMLImageElement,
    readonly cellW: number,
    readonly cellH: number
  ) {}

  draw(ctx: CanvasRenderingContext2D, col: number, row: number, x: number, y: number): void {
    ctx.drawImage(
      this.image,
      col * this.cellW,
      row * this.cellH,
      this.cellW,
      this.cellH,
      Math.round(x),
      Math.round(y),
      this.cellW,
      this.cellH
    );
  }
}

export type SpriteSheets = Partial<Record<SheetName, SpriteSheet>>;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load sprite sheet: ${url}`));
    image.src = url;
  });
}

/** Loads every sprite sheet once and shares them with all canvas renderers. */
@Injectable({ providedIn: 'root' })
export class SpriteAtlasService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private loading?: Promise<void>;

  readonly sheets: SpriteSheets = {};

  load(): Promise<void> {
    if (!this.isBrowser) return Promise.resolve();
    this.loading ??= Promise.all(
      (Object.keys(SHEET_DEFS) as SheetName[]).map(async (name) => {
        const def = SHEET_DEFS[name];
        try {
          this.sheets[name] = new SpriteSheet(await loadImage(def.url), def.cellW, def.cellH);
        } catch (error) {
          console.warn(error);
        }
      })
    ).then(() => undefined);
    return this.loading;
  }
}
