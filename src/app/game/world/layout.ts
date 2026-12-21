import type { Season } from '../../core/atmosphere/atmosphere.model';
import type { Lang } from '../../core/i18n/lang';
import { mulberry32, pick, range } from '../engine/random';
import { ART } from '../sprites/catalog';

/**
 * The map of the world, in internal pixels (x grows to the right, the ground line is y = 0 and
 * negative y goes up). Move a landmark or add a tree here and the world updates — no other code needed.
 */

export type LocationId = 'home' | 'about' | 'contact' | 'career' | 'projects' | 'cv' | 'fishing';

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
  /** The hero goes inside (the cabin): he walks up to its entrance at `x` and disappears. */
  enter?: boolean;
  /** Vertical nudge of the sprite (positive = down, sinks it into the ground). */
  dy?: number;
  /** Stands in the ground: the grass lip and the top of the soil are drawn again over its base. */
  inGround?: boolean;
}

export const WORLD_WIDTH = 1320;
/** Decorated forest beyond the first and last landmark; the two ends meet where the world loops. */
export const WORLD_PAD = 240;

/** The world is a ring: walking past its east end brings you back at its west end, and vice versa. */
export const LOOP_X0 = -WORLD_PAD;
export const LOOP_WIDTH = WORLD_WIDTH + WORLD_PAD * 2;

/** A far plane (depth < 1) is pinned to the ground here, so the forest behind the bridge and the chest stays put. */
const FAR_ANCHOR = 1300;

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

/**
 * West to east: Matheus' campfire (a camp outside the village), the west watchtower and its guard,
 * the village (cabin, mailbox, coffee stall, the square with the bench, the statue and the fountain,
 * the guild house with the quest board), the east watchtower, then the wild: the fishing bridge and
 * the buried chest.
 */
export const LOCATIONS: Record<LocationId, LocationDef> = {
  home: { id: 'home', route: '', sprite: ART.places.home, x: 190, standX: 166, reach: 34 },
  about: { id: 'about', route: 'about', sprite: ART.places.about, x: 504, standX: 478, reach: 38, enter: true, dy: 2, inGround: true },
  // The mailbox stands by the cabin: a way to write, not a chapter of the story.
  contact: { id: 'contact', route: 'contact', sprite: ART.places.contact, x: 566, standX: 556, reach: 16 },
  career: { id: 'career', route: 'career', sprite: ART.places.career, x: 772, standX: 750, reach: 26, dy: 2, inGround: true },
  // The board stands beside the guild's annex, clear of its doors and windows.
  projects: { id: 'projects', route: 'projects', sprite: ART.places.projects, x: 1045, standX: 1023, reach: 30, dy: 2, inGround: true },
  // Not in the hotbar: a place to find by walking (home of the fishing mini game, coming soon).
  fishing: { id: 'fishing', route: 'fishing', sprite: ART.places.fishing, x: 1186, standX: 1178, reach: 26 },
  cv: { id: 'cv', route: 'cv', sprite: ART.places.cv, x: 1332, standX: 1312, reach: 30 }
};

/** The chapters of the story, in the hotbar (and the ones the "explorer" achievement asks for). */
export const MAIN_LOCATIONS: readonly LocationId[] = ['home', 'about', 'career', 'projects', 'cv'];
/** Every place in the world, west to east. */
export const LOCATION_ORDER: readonly LocationId[] = ['home', 'about', 'contact', 'career', 'projects', 'fishing', 'cv'];

/** The village's watchtowers; the fence runs along the back between them. */
export const TOWERS = { west: 372, east: 1092 } as const;
/** The river the bridge spans: a gap in the ground strip between these world x. */
export const RIVER = { x0: 1130, x1: 1242 } as const;
/** The stall of the coffee vendor. (The bench by the statue is out for now: sitting comes back later, facing the viewer.) */
export const STALL_X = 648;
export const FOUNTAIN_X = 830;

export type VillagerId = 'guard' | 'vendor' | 'dev';

export interface VillagerDef {
  id: VillagerId;
  sprite: string;
  x: number;
  /** Faces west (towards the campfire and the visitors arriving). */
  flip?: boolean;
  /** How many lines they have (`villagers.<id>.<n>` in the dictionaries). */
  lines: number;
}

/** The villagers stand at their posts; they mutter now and then, and say a line when you press E. */
export const VILLAGERS: readonly VillagerDef[] = [
  { id: 'guard', sprite: ART.characters.guard, x: TOWERS.west + 36, flip: true, lines: 4 },
  { id: 'vendor', sprite: ART.characters.vendor, x: STALL_X, flip: true, lines: 4 },
  { id: 'dev', sprite: ART.characters.dev, x: 880, flip: true, lines: 12 }
];

/** Depth planes: `back` sits behind landmarks with slight parallax, `behind` right behind the landmarks
    (the fence, the towers, the guild house), `front` passes in front of the hero. */
export type Plane = 'back' | 'behind' | 'main' | 'front';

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
  /** Stands in the ground: the grass lip and the top of the soil are drawn again over its base. */
  inGround?: boolean;
  /** Can be clicked to shake (trees/bushes). */
  shake?: boolean;
}

const WARM: readonly Season[] = ['spring', 'summer'];
const FALLISH: readonly Season[] = ['autumn'];

/** The fence along the back of the village, from tower to tower (the three tiles in a loose order). */
function villageFence(): SceneryItem[] {
  const order = [0, 1, 2, 0, 2, 1, 1, 0, 2];
  const items: SceneryItem[] = [];
  const first = TOWERS.west + 32;
  let x = first;
  for (let i = 0; x < TOWERS.east - 12; x += 24, i++) {
    items.push({ sprite: ART.props.villageFence[order[i % order.length]], x, plane: 'behind' });
  }
  // A stake closes each end, so the rails don't stop in mid-air.
  items.push({ sprite: ART.props.villageFencePost, x: first - 13, plane: 'behind' });
  items.push({ sprite: ART.props.villageFencePost, x: x - 24 + 13, plane: 'behind' });
  return items;
}

/** Hand-placed scenery around the landmarks. */
export const SCENERY: readonly SceneryItem[] = [
  // Billboard by the west end, just past the seam where the world loops
  { sprite: ART.props.billboard.pt, x: -168, plane: 'main', lang: 'pt' },
  { sprite: ART.props.billboard.en, x: -168, plane: 'main', lang: 'en' },
  // West woods
  { sprite: ART.scenery.pine[2], x: -40, plane: 'main', shake: true },
  { sprite: ART.scenery.oak[2], x: 34, plane: 'main', shake: true },
  { sprite: ART.scenery.pine[0], x: 92, plane: 'main', shake: true },
  { sprite: ART.scenery.bush[0], x: 122, plane: 'main', shake: true },
  { sprite: ART.props.flowers, x: 140, plane: 'main', seasons: WARM },
  { sprite: ART.props.mushrooms, x: 110, plane: 'main', seasons: ['autumn', 'spring'] },
  { sprite: ART.props.snowman, x: 152, plane: 'main', seasons: ['winter'] },
  // Campfire (home): Matheus' camp outside the village
  { sprite: ART.props.log, x: 214, plane: 'main' },
  { sprite: ART.props.sign, x: 262, plane: 'main' },
  { sprite: ART.props.leafpile, x: 229, plane: 'main', seasons: FALLISH },
  // The trail from the camp to the village
  { sprite: ART.scenery.oak[0], x: 300, plane: 'main', shake: true },
  { sprite: ART.props.flowers, x: 318, plane: 'main', seasons: WARM, flip: true },
  { sprite: ART.scenery.bush[1], x: 340, plane: 'main', shake: true },
  // The village: towers at both ends, the fence along the back, the guild house behind the board
  // Each tower faces out of the village: the art faces right, so the west one is mirrored.
  { sprite: ART.props.tower, x: TOWERS.west, plane: 'behind', flip: true, dy: 1, inGround: true },
  { sprite: ART.props.tower, x: TOWERS.east, plane: 'behind', dy: 1, inGround: true },
  // A lamp so the west guard isn't standing in the dark at night
  { sprite: ART.props.lamp, x: TOWERS.west + 54, plane: 'main' },
  ...villageFence(),
  { sprite: ART.props.guild, x: 960, plane: 'behind', dy: 2, inGround: true },
  { sprite: ART.props.stall, x: STALL_X, plane: 'behind' },
  // Cabin (about) and the mailbox (contact)
  { sprite: ART.scenery.bush[1], x: 444, plane: 'main', shake: true, seasons: ['spring', 'summer', 'autumn'] },
  { sprite: ART.props.pumpkin, x: 590, plane: 'main', seasons: FALLISH },
  { sprite: ART.props.sunflower, x: 589, plane: 'main', seasons: ['summer'] },
  { sprite: ART.props.flowers, x: 589, plane: 'main', seasons: ['spring'] },
  { sprite: ART.props.lamp, x: 608, plane: 'main' },
  // Between the stall and the statue
  { sprite: ART.props.flowers, x: 691, plane: 'main', seasons: WARM },
  { sprite: ART.props.pumpkin, x: 691, plane: 'main', seasons: FALLISH, flip: true },
  // The square (career): statue, fountain
  { sprite: ART.props.fountain, x: FOUNTAIN_X, plane: 'main', dy: 2, inGround: true },
  { sprite: ART.props.flowers, x: 863, plane: 'main', seasons: WARM, flip: true },
  { sprite: ART.props.lamp, x: 900, plane: 'main' },
  { sprite: ART.props.leafpile, x: 892, plane: 'main', seasons: FALLISH, flip: true },
  // Guild house and quest board (projects)
  { sprite: ART.props.flowers, x: 1070, plane: 'main', seasons: ['spring'] },
  { sprite: ART.props.sunflower, x: 1070, plane: 'main', seasons: ['summer'] },
  // Past the east tower: the wild, the fishing bridge and the buried chest
  // Past the bridge (on it they stood on the deck): the pine over the mushrooms, the bush behind the boulder
  { sprite: ART.scenery.pine[1], x: 1298, plane: 'main', shake: true },
  { sprite: ART.scenery.bush[0], x: 1262, plane: 'main', shake: true, flip: true },
  { sprite: ART.scenery.boulder[0], x: 1264, plane: 'front', dy: 2 },
  { sprite: ART.props.mushrooms, x: 1286, plane: 'main', seasons: ['autumn'] },
  { sprite: ART.scenery.oak[1], x: 1368, plane: 'main', shake: true },
  { sprite: ART.scenery.boulder[1], x: 1396, plane: 'front', dy: 2 },
  { sprite: ART.scenery.pine[0], x: 1430, plane: 'main', shake: true },
  { sprite: ART.scenery.oak[2], x: 1484, plane: 'main', shake: true },
  { sprite: ART.scenery.pine[1], x: 1536, plane: 'main', shake: true },
  // Foreground tufts that pass in front of the hero (the rocks above sit in front of it too)
  { sprite: ART.scenery.bush[1], x: 66, plane: 'front' },
  { sprite: ART.scenery.bush[1], x: 1354, plane: 'front' }
];

/**
 * The middle row behind the landmarks (seeded, so it is the same on every visit): only the smaller,
 * cooler trees, so they read as further away than the buildings. Never the same tree twice in a row.
 */
export function backForest(seed = 7): SceneryItem[] {
  const random = mulberry32(seed);
  const trees = ART.scenery.mid;
  const items: SceneryItem[] = [];
  for (let x = -WORLD_PAD; x < WORLD_WIDTH + WORLD_PAD; x += range(random, 34, 70)) {
    const sprite = pick(random, trees);
    const last = items[items.length - 1];
    const flip = last && last.sprite === sprite ? !last.flip : random() < 0.5;
    items.push({ sprite, x: Math.round(x), plane: 'back', flip });
  }
  return items;
}

