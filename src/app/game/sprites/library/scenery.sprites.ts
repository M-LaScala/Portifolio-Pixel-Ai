import { PixelImage } from '../../engine/pixel-image';
import { BACKDROP, cloudImages, groundImage, skyArt } from '../../world/terrain';
import type { ProceduralSpriteDef } from '../sprite.model';

/**
 * The big scenery: the four distant layers, the ground strip, the clouds, the sun and the moon.
 * They are built in code (see world/terrain.ts; the clouds, sun and moon are PixelLab drawings), but listed here so they show up in the Sprites
 * tab and can be replaced by a PNG through public/assets/sprites/overrides.json like any other
 * sprite. The sun's glow, the stars, the aurora and the weather stay in code.
 */

/** Mixes a hex colour toward another by `t` (0..1). */
function mix(a: string, b: string, t: number): string {
  const ch = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

/** The PixelLab sun: a day frame and a warm frame (low in the sky, at dawn and dusk). */
function sun(): PixelImage[] {
  return [skyArt('sun'), skyArt('sun', undefined, (c) => mix(c, '#ff8a3a', 0.4))];
}

/** The PixelLab full moon with its craters. */
function moon(): PixelImage[] {
  return [skyArt('moon')];
}

const scenery = (id: string, build: ProceduralSpriteDef['build'], anchor: ProceduralSpriteDef['anchor'] = 'top-left'): ProceduralSpriteDef => ({
  id,
  group: 'scenery',
  kind: 'procedural',
  anchor,
  build
});

export const SCENERY_SPRITES: ProceduralSpriteDef[] = [
  ...BACKDROP.map((layer) => scenery(layer.id, (season, tokens) => [layer.build(tokens, season)])),
  scenery('scenery.ground', (season, tokens) => [groundImage(tokens, season)]),
  scenery('scenery.cloud', () => cloudImages()),
  scenery('scenery.sun', () => sun(), 'center'),
  scenery('scenery.moon', () => moon(), 'center')
];
