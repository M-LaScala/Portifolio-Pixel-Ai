import { PixelImage } from '../../engine/pixel-image';
import { BACKDROP, cloudImages, groundImage } from '../../world/terrain';
import type { ProceduralSpriteDef } from '../sprite.model';

/**
 * The big scenery: the four distant layers, the ground strip, the clouds, the sun and the moon.
 * They are generated in code (see world/terrain.ts), but listed here so they show up in the Sprites
 * tab and can be replaced by a PNG through public/assets/sprites/overrides.json like any other
 * sprite. The sun's glow, the stars, the aurora and the weather stay in code.
 */

/** A filled pixel circle centred on (cx, cy). */
function disc(img: PixelImage, cx: number, cy: number, r: number, color: string): void {
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    for (let dx = -half; dx <= half; dx++) img.set(cx + dx, cy + dy, color);
  }
}

/** The sun: a day frame and a warm frame (low in the sky, at dawn and dusk). */
function sun(): PixelImage[] {
  return [
    ['#ffe9a0', '#fffbe6'],
    ['#ffb45a', '#ffe2a0']
  ].map(([body, core]) => {
    const img = new PixelImage(17, 17);
    disc(img, 8, 8, 8, body);
    disc(img, 7, 7, 5, core);
    return img;
  });
}

/** The full moon with its craters. */
function moon(): PixelImage[] {
  const img = new PixelImage(15, 15);
  disc(img, 7, 7, 7, '#f2ecd6');
  for (const [x, y, w, h] of [
    [4, 5, 2, 2],
    [9, 8, 3, 2],
    [6, 10, 2, 1]
  ]) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) img.set(x + dx, y + dy, '#d4ccb4');
  }
  return [img];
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
