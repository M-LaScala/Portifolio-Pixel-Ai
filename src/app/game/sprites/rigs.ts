/**
 * Where the weather accessories go on each walking character, and how their animations run. The
 * player (PixelLab body, 28x27) and Matheus (classic hand-drawn body, 16x24) differ, so each prefix
 * in ART.characters has its own rig. Points are [x, y] from the top-left of the frame, facing right.
 */
export type Point = readonly [number, number];

/** Where the hands are in one frame: the umbrella goes in the front one, the lantern hangs from the back one. */
export interface Hands {
  front: Point;
  back: Point;
}

/** One value per frame of each pose (`look` is the look-up and look-down poses; walking looking uses `walk`). */
export interface PerPose<T> {
  idle: readonly T[];
  walk: readonly T[];
  jump: T;
  look: T;
}

export interface CharacterRig {
  /** Walk frames and their speed (frames per second at walking pace). */
  walkFrames: number;
  walkFps: number;
  /** Rows the head moves down in each frame (keeps the winter hat glued to the head). */
  head: PerPose<number>;
  /** The hands in each frame, already moved with the frame's bob, so held things follow every pose. */
  hands: PerPose<Hands>;
  /** This body's accessories: the beanie and scarf (winter), the umbrella (rain), the lantern (night). */
  winter: string;
  umbrella: string;
  lantern: string;
  /** Where the winter overlay's top-left goes. */
  beanie: Point;
}

const hands = (front: Point, back: Point): Hands => ({ front, back });

/** The classic body keeps its hands in place; they only bob down with the frame. */
const classicHands = (bob: number) => hands([11, 15 + bob], [3, 15 + bob]);

const CLASSIC_RIG: CharacterRig = {
  walkFrames: 4,
  walkFps: 9,
  head: { idle: [0, 1], walk: [1, 0, 1, 0], jump: 0, look: 0 },
  hands: {
    idle: [0, 1].map(classicHands),
    walk: [1, 0, 1, 0].map(classicHands),
    jump: classicHands(0),
    look: classicHands(0)
  },
  winter: 'npc.winter',
  umbrella: 'npc.umbrella',
  lantern: 'npc.lantern',
  beanie: [0, 0]
};

/** Measured on the PixelLab frames (hero.sprites.ts): the skin pixels of each hand. */
const HERO_RIG: CharacterRig = {
  walkFrames: 8,
  walkFps: 12,
  head: { idle: [0, 0], walk: [0, 1, 1, 0, 0, 1, 1, 0], jump: 0, look: 0 },
  hands: {
    idle: [hands([11, 18], [10, 18]), hands([11, 18], [10, 18])],
    // One hand shows while the arms pass the body (frames 0-3); both show at the wide steps (4-7).
    walk: [
      hands([13, 18], [12, 18]),
      hands([16, 18], [14, 18]),
      hands([14, 18], [13, 18]),
      hands([12, 18], [11, 18]),
      hands([17, 19], [9, 18]),
      hands([20, 18], [7, 18]),
      hands([19, 18], [7, 18]),
      hands([17, 19], [9, 18])
    ],
    // Mid-jump both arms fly up: the front hand out ahead, the back hand above the head.
    jump: hands([21, 9], [7, 3]),
    look: hands([11, 18], [10, 18])
  },
  winter: 'hero.winter',
  umbrella: 'hero.umbrella',
  lantern: 'hero.lantern',
  beanie: [10, 1]
};

const RIGS: Record<string, CharacterRig> = { hero: HERO_RIG, npc: CLASSIC_RIG };

export const rigOf = (skin: string): CharacterRig => RIGS[skin] ?? CLASSIC_RIG;
