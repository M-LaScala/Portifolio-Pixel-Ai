import type { Season } from '../../core/atmosphere/atmosphere.model';
import type { PixelImage } from '../engine/pixel-image';
import type { SeasonTokens } from './palettes';

/**
 * A palette entry maps one character of a pixel map to a colour:
 *  - `'#rrggbb'`      a fixed colour
 *  - `'@token'`       a colour from the active season palette (see palettes.ts) — this is how one
 *                     drawing is recoloured for spring, summer, autumn and winter
 *  - `{ color, glow }` an emissive pixel that stays lit at night (windows, lamps, gems...)
 *  - `null`           transparent
 * The characters `.` and space are always transparent.
 */
export type PaletteEntry = string | null | { color: string; glow?: boolean };
export type Palette = Record<string, PaletteEntry>;

export type SpriteGroup = 'hero' | 'landmark' | 'prop' | 'critter' | 'tree' | 'scenery' | 'fish' | 'icon';

/** Where the sprite is "held": `bottom` = bottom-centre (things standing on the ground). */
export type Anchor = 'bottom' | 'center' | 'top-left' | readonly [number, number];

interface SpriteBase {
  id: string;
  group: SpriteGroup;
  anchor?: Anchor;
  /** Animation speed in frames per second (default 6). */
  fps?: number;
  /** Paint snow on upward-facing surfaces in winter. */
  snow?: boolean;
  /** Only rows above this one get snow (e.g. not the braces under a bridge's deck). */
  snowAbove?: number;
}

/** Hand-authored pixel map — edit the strings to redraw the sprite. */
export interface PixelSpriteDef extends SpriteBase {
  kind?: 'pixels';
  palette: Palette;
  /** One multi-line string per animation frame. Every row should have the same width. */
  frames: readonly string[];
  /** Per-season replacements of the palette and/or the frames. */
  seasonal?: Partial<Record<Season, { palette?: Palette; frames?: readonly string[] }>>;
}

/** Generated in code (trees, rocks...). Can still be replaced by a PNG override. */
export interface ProceduralSpriteDef extends SpriteBase {
  kind: 'procedural';
  build: (season: Season, tokens: SeasonTokens) => PixelImage[];
}

export type SpriteDef = PixelSpriteDef | ProceduralSpriteDef;

export interface BakedSprite {
  id: string;
  w: number;
  h: number;
  /** Anchor offset inside the frame. */
  ax: number;
  ay: number;
  fps: number;
  frames: HTMLCanvasElement[];
  /** Emissive-only version of each frame (null when the frame has no glowing pixels). */
  glow: (HTMLCanvasElement | null)[];
  images: PixelImage[];
  source: 'pixels' | 'procedural' | 'override';
}
