import type { Palette, PixelSpriteDef } from '../sprite.model';
import { CLASSIC_ACCESSORIES, CLASSIC_IDLE, CLASSIC_JUMP, CLASSIC_WALK } from './hero-classic.sprites';
import { ICON_SPRITES } from './icons.sprites';

/**
 * Matheus, the NPC who waits by the campfire, dressed as a backpacker: olive jacket with the pack's
 * shoulder strap across the chest, khaki trousers, brown boots and a leather backpack with a red
 * bedroll on top. He is drawn from the classic hero's frames (hero-classic.sprites.ts), so he has the same head, body,
 * animation and head bob, and every weather accessory (beanie and scarf, umbrella, lantern) lines
 * up on him too.
 *
 * Extra legend: g/G/f jacket · K/L/M trousers · n boots · y/Y bedroll · a/A leather · z buckle.
 */
const LOOK: Palette = {
  g: '#5d7a3a',
  G: '#7f9e52',
  f: '#3e5427',
  K: '#a08a5c',
  L: '#b9a374',
  M: '#7d6a44',
  n: '#5a3a22',
  y: '#c84a3a',
  Y: '#8f2f24',
  a: '#8a5a32',
  A: '#5c3a21',
  z: '#ffd36b'
};

/** The hoodie becomes the jacket (the drawstring goes); the jeans become khakis; the shoes, boots. */
const JACKET: Record<string, string> = { p: 'g', P: 'G', q: 'f', w: 'g' };
const TROUSERS: Record<string, string> = { j: 'K', J: 'L', k: 'M', b: 'n' };

/** Backpack on his back (the sprite faces right, so the back is on the left), from 4 rows below the eye. */
const PACK = ['.oooo.', 'oyyyyo', 'oYYYYo', 'oaaaao', 'oaaaAo', 'oazaAo', 'oaaaAo', '.oooo.'];
/** The 16x16 portrait ends at the shoulders: only the top of the pack peeks out, closed by the bottom outline. */
const PACK_PEEK = ['.oooo.', 'oyyyyo', 'oYYYYo', 'oaaaao', 'oaaaAo', 'oooooo'];
const PACK_ROW = 4;
/** The pack's shoulder strap runs down the chest along this column, from 5 to 8 rows below the eye. */
const STRAP_COL = 7;

/** Turns one of the hero's frames into Matheus. Rows are counted from the eye pixel, which every frame has. */
function asMatheus(frame: string, pack: readonly string[] = PACK): string {
  const rows = frame
    .split('\n')
    .map((row) => row.trim())
    .filter((row) => row.length > 0)
    .map((row) => [...row]);
  const eye = rows.findIndex((row) => row.includes('e'));
  if (eye < 0) throw new Error('npc.sprites: every hero frame needs an eye pixel (e)');

  rows.forEach((row, r) => {
    const rel = r - eye;
    row.forEach((ch, c) => {
      if (rel >= 4 && rel <= 9 && JACKET[ch]) row[c] = rel >= 5 && rel <= 8 && c === STRAP_COL ? 'A' : JACKET[ch];
      else if (rel >= 10 && TROUSERS[ch]) row[c] = TROUSERS[ch];
    });
  });
  pack.forEach((line, i) => {
    const row = rows[eye + PACK_ROW + i];
    if (row) [...line].forEach((ch, c) => ch !== '.' && (row[c] = ch));
  });
  return rows.map((row) => row.join('')).join('\n');
}

const matheus = (base: PixelSpriteDef, id: string, pack = PACK): PixelSpriteDef => ({
  ...base,
  id,
  palette: { ...base.palette, ...LOOK },
  frames: base.frames.map((frame) => asMatheus(frame, pack))
});

export const NPC_IDLE = matheus(CLASSIC_IDLE, 'npc.idle');
export const NPC_WALK = matheus(CLASSIC_WALK, 'npc.walk');
export const NPC_JUMP = matheus(CLASSIC_JUMP, 'npc.jump');

/** 16x16 portrait for the HUD and the hotbar, derived from the hero's icon the same way. */
const HERO_ICON = ICON_SPRITES.find((s) => s.id === 'icon.hero');
if (!HERO_ICON) throw new Error('npc.sprites: icon.hero is missing');
export const MATHEUS_ICON = matheus(HERO_ICON, 'icon.matheus', PACK_PEEK);

export const NPC_SPRITES = [NPC_IDLE, NPC_WALK, NPC_JUMP, MATHEUS_ICON, ...CLASSIC_ACCESSORIES];
