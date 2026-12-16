/**
 * Where the weather accessories go on each walking character, and how their animations run. The
 * player and Matheus share the PixelLab body (28x27), so they share a rig; another body would get its
 * own, keyed by its prefix in ART.characters. Points are [x, y] from the top-left of the frame, facing right.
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
  /**
   * Standing and walking in the rain the body holds the umbrella itself (`<prefix>.rain-idle` and
   * `<prefix>.rain-walk`, 36x39 frames): only the free hand is needed, for the lantern, per frame.
   */
  rain: { idle: readonly Point[]; walk: readonly Point[] };
}

const hands = (front: Point, back: Point): Hands => ({ front, back });

/** Measured on the PixelLab frames (hero.sprites.ts): the skin pixels of each hand. */
const HERO_RIG: CharacterRig = {
  walkFrames: 8,
  walkFps: 12,
  head: { idle: [0, 1], walk: [0, 1, 1, 0, 0, 1, 1, 0], jump: -1, look: 0 },
  hands: {
    // Breathing out (frame 2) the chest sinks, but the hands stay where they hang.
    idle: [hands([11, 18], [10, 18]), hands([11, 18], [10, 18])],
    // Walking, the umbrella stays put over the head (it only bobs with the step) while the lantern
    // swings with the back hand: one hand shows as the arms pass the body (0-3), both at the wide steps (4-7).
    walk: [
      hands([11, 18], [12, 18]),
      hands([11, 19], [14, 18]),
      hands([11, 19], [13, 18]),
      hands([11, 18], [11, 18]),
      hands([11, 18], [9, 18]),
      hands([11, 19], [7, 18]),
      hands([11, 19], [7, 18]),
      hands([11, 18], [9, 18])
    ],
    // Mid-jump both arms go up above the head: the umbrella rises with the front hand.
    jump: hands([21, 2], [8, 3]),
    look: hands([11, 18], [10, 18])
  },
  // Measured on the rain frames: the free hand peeks out past the hip (behind it in walk frames 1-3)
  rain: {
    idle: [[21, 31], [21, 31]],
    walk: [[20, 31], [20, 31], [20, 31], [21, 31], [21, 30], [22, 30], [24, 30], [23, 30]]
  },
  winter: 'hero.winter',
  umbrella: 'hero.umbrella',
  lantern: 'hero.lantern',
  beanie: [10, 1]
};

/** Matheus is the hero's frames recoloured (characters.sprites.ts), so his hands and head are the hero's. */
const RIGS: Record<string, CharacterRig> = { hero: HERO_RIG, npc: HERO_RIG };

export const rigOf = (skin: string): CharacterRig => RIGS[skin] ?? HERO_RIG;
