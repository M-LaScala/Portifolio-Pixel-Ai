import type { SpriteDef } from '../sprite.model';
import { CHARACTER_SPRITES } from './characters.sprites';
import { CRITTER_SPRITES } from './critters.sprites';
import { FISH_SPRITES } from './fish.sprites';
import { FLORA_SPRITES } from './flora.sprites';
import { HERO_SPRITES } from './hero.sprites';
import { ICON_SPRITES } from './icons.sprites';
import { LANDMARK_SPRITES } from './landmarks.sprites';
import { NPC_SPRITES } from './npc.sprites';
import { SCENERY_SPRITES } from './scenery.sprites';
import { VILLAGE_SPRITES } from './village.sprites';

/** Every sprite the game knows about. Add a definition to one of these files and it shows up everywhere (and in the Sprite Lab). */
export const ALL_SPRITES: readonly SpriteDef[] = [
  ...HERO_SPRITES,
  ...NPC_SPRITES,
  ...CHARACTER_SPRITES,
  ...LANDMARK_SPRITES,
  ...CRITTER_SPRITES,
  ...FLORA_SPRITES,
  ...ICON_SPRITES,
  ...VILLAGE_SPRITES,
  ...SCENERY_SPRITES,
  ...FISH_SPRITES
];
