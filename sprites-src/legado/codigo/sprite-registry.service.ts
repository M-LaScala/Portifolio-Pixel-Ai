import { Injectable, signal } from '@angular/core';
import type { Season } from '../../core/atmosphere/atmosphere.model';
import { PixelImage } from '../engine/pixel-image';
import { ALL_SPRITES } from './library';
import { SEASON_TOKENS } from './palettes';
import { applySnow, bakePixelSprite } from './sprite-baker';
import type { Anchor, BakedSprite, SpriteDef } from './sprite.model';

/**
 * Manifest entry for a hand-drawn replacement. Frames are laid out horizontally in the PNG.
 * Key `"<id>"` replaces the sprite in every season; `"<id>@<season>"` only in that season.
 */
interface OverrideEntry {
  file: string;
  frames?: number;
  /** Optional PNG (same layout) containing only the pixels that glow at night. */
  glowFile?: string;
}

interface LoadedOverride extends OverrideEntry {
  image: HTMLImageElement;
  glowImage?: HTMLImageElement;
}

const OVERRIDES_URL = 'assets/sprites/overrides.json';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${url}`));
    img.src = url;
  });
}

function anchorOf(anchor: Anchor | undefined, images: PixelImage[]): [number, number] {
  const w = images[0]?.w ?? 0;
  const h = images[0]?.h ?? 0;
  if (anchor === 'center') return [Math.floor(w / 2), Math.floor(h / 2)];
  if (anchor === 'top-left') return [0, 0];
  if (Array.isArray(anchor)) return [anchor[0], anchor[1]];
  // Default "bottom": feet on the lowest opaque row of any frame, so sprites never float.
  let lowest = 0;
  for (const img of images) {
    for (let y = img.h - 1; y >= lowest; y--) {
      let found = false;
      for (let x = 0; x < img.w; x++) {
        if (img.opaque(x, y)) {
          found = true;
          break;
        }
      }
      if (found) {
        lowest = Math.max(lowest, y + 1);
        break;
      }
    }
  }
  return [Math.floor(w / 2), lowest || h];
}

/**
 * Bakes sprite definitions into canvases for the active season and caches the result.
 * Also loads optional PNG overrides so artists can replace any sprite without touching code.
 */
@Injectable({ providedIn: 'root' })
export class SpriteRegistry {
  private readonly defs = new Map<string, SpriteDef>(ALL_SPRITES.map((d) => [d.id, d]));
  private readonly cache = new Map<string, BakedSprite>();
  private readonly iconCache = new Map<string, string>();
  private readonly overrides = new Map<string, LoadedOverride>();
  private overridesLoading?: Promise<void>;

  /** Bumped whenever cached art changes (overrides loaded), so views can refresh. */
  readonly version = signal(0);

  list(): SpriteDef[] {
    return [...this.defs.values()];
  }

  has(id: string): boolean {
    return this.defs.has(id);
  }

  isOverridden(id: string, season: Season): boolean {
    return this.overrides.has(`${id}@${season}`) || this.overrides.has(id);
  }

  loadOverrides(): Promise<void> {
    this.overridesLoading ??= (async () => {
      try {
        const response = await fetch(OVERRIDES_URL, { cache: 'no-cache' });
        if (!response.ok) return;
        const manifest = (await response.json()) as Record<string, OverrideEntry>;
        const base = OVERRIDES_URL.slice(0, OVERRIDES_URL.lastIndexOf('/') + 1);
        await Promise.all(
          Object.entries(manifest)
            .filter(([key]) => !key.startsWith('$'))
            .map(async ([key, entry]) => {
              try {
                const image = await loadImage(base + entry.file);
                const glowImage = entry.glowFile ? await loadImage(base + entry.glowFile) : undefined;
                this.overrides.set(key, { ...entry, image, glowImage });
              } catch (error) {
                console.warn('[sprites] override skipped:', key, error);
              }
            })
        );
        if (this.overrides.size) {
          this.cache.clear();
          this.iconCache.clear();
          this.version.update((v) => v + 1);
        }
      } catch {
        // No manifest (or offline): the built-in art is used.
      }
    })();
    return this.overridesLoading;
  }

  get(id: string, season: Season): BakedSprite {
    const key = `${id}@${season}`;
    let baked = this.cache.get(key);
    if (!baked) {
      baked = this.bake(id, season);
      this.cache.set(key, baked);
    }
    return baked;
  }

  /** Drops every cached season except `keep` (the art is cheap to re-bake). */
  trim(keep: Season): void {
    for (const key of this.cache.keys()) if (!key.endsWith(`@${keep}`)) this.cache.delete(key);
  }

  /** PNG data URL of one frame at 1:1 (CSS scales it up with `image-rendering: pixelated`). */
  frameUrl(id: string, season: Season, frame = 0): string {
    const key = `${id}@${season}#${frame}`;
    const cached = this.iconCache.get(key);
    if (cached) return cached;
    const sprite = this.get(id, season);
    const url = sprite.frames[Math.min(frame, sprite.frames.length - 1)].toDataURL('image/png');
    this.iconCache.set(key, url);
    return url;
  }

  /** Exports a sprite as a horizontal PNG strip (all frames) for the Sprite Lab. */
  exportStrip(id: string, season: Season, glowOnly = false): string {
    const sprite = this.get(id, season);
    const canvas = document.createElement('canvas');
    canvas.width = sprite.w * sprite.frames.length;
    canvas.height = sprite.h;
    const ctx = canvas.getContext('2d')!;
    sprite.frames.forEach((frame, i) => {
      const source = glowOnly ? sprite.glow[i] : frame;
      if (source) ctx.drawImage(source, i * sprite.w, 0);
    });
    return canvas.toDataURL('image/png');
  }

  private bake(id: string, season: Season): BakedSprite {
    const def = this.defs.get(id);
    const tokens = SEASON_TOKENS[season];
    if (!def) return this.placeholder(id);

    const override = this.overrides.get(`${id}@${season}`) ?? this.overrides.get(id);
    let images: PixelImage[];
    let source: BakedSprite['source'];
    if (override) {
      images = this.sliceOverride(override);
      source = 'override';
    } else if (def.kind === 'procedural') {
      images = def.build(season, tokens);
      source = 'procedural';
    } else {
      images = bakePixelSprite(def, season, tokens);
      source = 'pixels';
    }
    if (def.snow && season === 'winter' && source !== 'override') {
      images.forEach((img, i) => applySnow(img, tokens, i + id.length, def.snowAbove));
    }

    const [ax, ay] = anchorOf(def.anchor, images);
    return {
      id,
      w: images[0].w,
      h: images[0].h,
      ax,
      ay,
      fps: def.fps ?? 6,
      images,
      frames: images.map((img) => img.toCanvas()),
      glow: images.map((img) => (img.hasGlow() ? img.toCanvas(true) : null)),
      source
    };
  }

  private sliceOverride(entry: LoadedOverride): PixelImage[] {
    const count = Math.max(1, entry.frames ?? 1);
    const w = Math.floor(entry.image.naturalWidth / count);
    const h = entry.image.naturalHeight;
    return Array.from({ length: count }, (_, i) => {
      const img = PixelImage.fromCanvas(entry.image, i * w, 0, w, h);
      if (entry.glowImage) {
        const glow = PixelImage.fromCanvas(entry.glowImage, i * w, 0, w, h);
        for (let p = 0; p < glow.px.length; p++) if (glow.px[p] >>> 24 > 0) img.glow[p] = 1;
      }
      return img;
    });
  }

  private placeholder(id: string): BakedSprite {
    console.warn(`[sprites] unknown sprite "${id}"`);
    const img = new PixelImage(4, 4);
    img.rect(0, 0, 4, 4, '#ff00ff');
    return { id, w: 4, h: 4, ax: 2, ay: 4, fps: 1, images: [img], frames: [img.toCanvas()], glow: [null], source: 'pixels' };
  }
}
