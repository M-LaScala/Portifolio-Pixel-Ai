import type { Season } from '../../core/atmosphere/atmosphere.model';
import type { Lang } from '../../core/i18n/lang';
import { mulberry32, pick, range } from '../engine/random';
import { ART } from '../sprites/catalog';

/**
 * The map of the world, in internal pixels (x grows to the right, the ground line is y = 0 and
 * negative y goes up). Move a landmark or add a tree here and the world updates — no other code needed.
 */

export type LocationId = 'home' | 'about' | 'contact' | 'career' | 'projects' | 'cv' | 'cave';

export interface LocationDef {
  id: LocationId;
  /** Router path (without the leading slash). */
  route: string;
  /** Sprite that represents the place. */
  sprite: string;
  x: number;
  /** Where the hero stops when travelling here. */
  standX: number;
  /** Interaction radius around standX for the "press E" prompt. */
  reach: number;
  /** The hero goes inside (cabin, cave): he walks up to its entrance at `x` and disappears. */
  enter?: boolean;
  /** Vertical nudge of the sprite (positive = down, sinks it into the ground). */
  dy?: number;
}

export const WORLD_WIDTH = 1180;
/** Decorated forest beyond the first and last landmark; the two ends meet where the world loops. */
export const WORLD_PAD = 260;

/** The world is a ring: walking past its east end brings you back at its west end, and vice versa. */
export const LOOP_X0 = -WORLD_PAD;
export const LOOP_WIDTH = WORLD_WIDTH + WORLD_PAD * 2;

/** A far plane (depth < 1) is pinned to the ground here, so the forest behind the chest and the cave stays put. */
const FAR_ANCHOR = 1060;

/**
 * Screen x of world x seen from a camera at `camX` (any lap), using the copy of the looping world
 * closest to the middle of a view `w` wide. A far plane (`depth` < 1) scrolls slower and is laid out
 * `depth` times narrower, so it also comes back around exactly once per lap.
 */
export function loopScreenX(x: number, camX: number, w: number, depth = 1): number {
  const period = LOOP_WIDTH * depth;
  const sx = depth * (x - camX) + (1 - depth) * FAR_ANCHOR;
  return sx - Math.round((sx - w / 2) / period) * period;
}

export const LOCATIONS: Record<LocationId, LocationDef> = {
  home: { id: 'home', route: '', sprite: ART.places.home, x: 190, standX: 166, reach: 34 },
  about: { id: 'about', route: 'about', sprite: ART.places.about, x: 392, standX: 366, reach: 38, enter: true },
  // The mailbox stands by the cabin's garden gate: a way to write, not a chapter of the story.
  contact: { id: 'contact', route: 'contact', sprite: ART.places.contact, x: 486, standX: 470, reach: 22 },
  career: { id: 'career', route: 'career', sprite: ART.places.career, x: 618, standX: 592, reach: 34 },
  projects: { id: 'projects', route: 'projects', sprite: ART.places.projects, x: 792, standX: 764, reach: 34 },
  cv: { id: 'cv', route: 'cv', sprite: ART.places.cv, x: 994, standX: 970, reach: 34 },
  // Not in the hotbar: a place to find by walking (home of a future mini game).
  cave: { id: 'cave', route: 'cave', sprite: ART.places.cave, x: 1090, standX: 1072, reach: 30, enter: true, dy: 2 }
};

/** The chapters of the story, in the hotbar (and the ones the "explorer" achievement asks for). */
export const MAIN_LOCATIONS: readonly LocationId[] = ['home', 'about', 'career', 'projects', 'cv'];
/** Every place in the world, west to east. */
export const LOCATION_ORDER: readonly LocationId[] = ['home', 'about', 'contact', 'career', 'projects', 'cv', 'cave'];

/** Depth planes: `back` sits behind landmarks with slight parallax, `front` passes in front of the hero. */
export type Plane = 'back' | 'main' | 'front';

export interface SceneryItem {
  sprite: string;
  x: number;
  plane: Plane;
  /** Only show in these seasons (all seasons when omitted). */
  seasons?: readonly Season[];
  /** Only show in this language (things with writing on them). */
  lang?: Lang;
  /** Mirror horizontally. */
  flip?: boolean;
  /** Vertical nudge (positive = down, e.g. to sink a rock into the ground). */
  dy?: number;
  /** Can be clicked to shake (trees/bushes). */
  shake?: boolean;
}

const WARM: readonly Season[] = ['spring', 'summer'];
const FALLISH: readonly Season[] = ['autumn'];

/** Hand-placed scenery around the landmarks. */
export const SCENERY: readonly SceneryItem[] = [
  // Billboard by the west end, just past the seam where the world loops
  { sprite: ART.props.billboard.pt, x: -168, plane: 'main', lang: 'pt' },
  { sprite: ART.props.billboard.en, x: -168, plane: 'main', lang: 'en' },
  { sprite: ART.props.lamp, x: -112, plane: 'main' },
  // West woods
  { sprite: ART.scenery.pine[2], x: -40, plane: 'main', shake: true },
  { sprite: ART.scenery.oak[2], x: 34, plane: 'main', shake: true },
  { sprite: ART.scenery.pine[0], x: 92, plane: 'main', shake: true },
  { sprite: ART.scenery.bush[0], x: 122, plane: 'main', shake: true },
  { sprite: ART.props.flowers, x: 140, plane: 'main', seasons: WARM },
  { sprite: ART.props.mushrooms, x: 110, plane: 'main', seasons: ['autumn', 'spring'] },
  // Campfire (home)
  { sprite: ART.props.log, x: 214, plane: 'main' },
  { sprite: ART.props.lamp, x: 240, plane: 'main' },
  { sprite: ART.props.snowman, x: 262, plane: 'main', seasons: ['winter'] },
  { sprite: ART.props.sign, x: 286, plane: 'main' },
  { sprite: ART.scenery.oak[0], x: 318, plane: 'main', shake: true },
  { sprite: ART.props.leafpile, x: 300, plane: 'main', seasons: FALLISH },
  // Cabin (about), its garden fence and the mailbox (contact) by the gate
  { sprite: ART.scenery.bush[1], x: 352, plane: 'main', shake: true, seasons: ['spring', 'summer', 'autumn'] },
  { sprite: ART.props.fence, x: 440, plane: 'main' },
  { sprite: ART.props.fence, x: 458, plane: 'main' },
  { sprite: ART.props.pumpkin, x: 450, plane: 'main', seasons: FALLISH },
  { sprite: ART.props.sunflower, x: 506, plane: 'main', seasons: ['summer'] },
  { sprite: ART.props.sunflower, x: 514, plane: 'main', seasons: ['summer'] },
  { sprite: ART.props.flowers, x: 524, plane: 'main', seasons: WARM, flip: true },
  // Statue (career): a little square with a blossom tree, a lamp and pebbles
  { sprite: ART.scenery.blossom[0], x: 548, plane: 'main', shake: true },
  { sprite: ART.props.lamp, x: 660, plane: 'main' },
  { sprite: ART.props.pebbles, x: 640, plane: 'front' },
  { sprite: ART.scenery.pine[1], x: 690, plane: 'main', shake: true },
  { sprite: ART.props.leafpile, x: 706, plane: 'main', seasons: FALLISH, flip: true },
  // Quest board (projects)
  { sprite: ART.scenery.oak[1], x: 730, plane: 'main', shake: true },
  { sprite: ART.props.flowers, x: 826, plane: 'main', seasons: WARM },
  { sprite: ART.scenery.bush[0], x: 846, plane: 'main', shake: true, flip: true },
  { sprite: ART.scenery.pine[2], x: 884, plane: 'main', shake: true },
  { sprite: ART.scenery.boulder[0], x: 922, plane: 'front', dy: 2 },
  { sprite: ART.props.mushrooms, x: 940, plane: 'main', seasons: ['autumn'] },
  // Chest (cv) and the cave (a landmark of its own); the pine stands clear of the cave mouth
  { sprite: ART.scenery.boulder[1], x: 1140, plane: 'front', dy: 2 },
  { sprite: ART.scenery.pine[0], x: 1162, plane: 'main', shake: true },
  { sprite: ART.scenery.oak[2], x: 1212, plane: 'main', shake: true },
  { sprite: ART.scenery.pine[1], x: 1268, plane: 'main', shake: true },
  { sprite: ART.scenery.bush[2], x: 1300, plane: 'main', shake: true },
  // Foreground tufts that pass in front of the hero (the rocks above sit in front of it too)
  { sprite: ART.scenery.bush[1], x: 66, plane: 'front' },
  { sprite: ART.scenery.bush[0], x: 712, plane: 'front', flip: true },
  { sprite: ART.scenery.bush[1], x: 1180, plane: 'front' }
];

/** A row of trees behind the landmarks (seeded, so it is the same on every visit). */
export function backForest(seed = 7): SceneryItem[] {
  const random = mulberry32(seed);
  const trees = [ART.scenery.pine[0], ART.scenery.pine[1], ART.scenery.pine[2], ART.scenery.oak[0], ART.scenery.oak[1], ART.scenery.oak[2]];
  const items: SceneryItem[] = [];
  for (let x = -WORLD_PAD; x < WORLD_WIDTH + WORLD_PAD; x += range(random, 44, 96)) {
    items.push({ sprite: pick(random, trees), x: Math.round(x), plane: 'back', flip: random() < 0.5 });
  }
  return items;
}

/** The hidden crystal in the dirt bank (secret achievement). x in world px, y below the ground line. */
export const HIDDEN_GEM = { x: 1128, y: 7 };
