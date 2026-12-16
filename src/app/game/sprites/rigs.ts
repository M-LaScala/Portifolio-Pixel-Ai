/**
 * Where the weather accessories go on each walking character, and how their animations run. The
 * player (PixelLab body, 28x27) and Matheus (classic hand-drawn body, 16x24) differ, so each prefix
 * in ART.characters has its own rig. Points are [x, y] from the top-left of the frame, facing right.
 */
export interface CharacterRig {
  /** Walk frames and their speed (frames per second at walking pace). */
  walkFrames: number;
  walkFps: number;
  /** Rows the head moves down in each frame of each pose (keeps the winter hat glued to the head). */
  head: { idle: readonly number[]; walk: readonly number[]; jump: number; look: number };
  /** This body's accessories: the beanie and scarf (winter), the umbrella (rain), the lantern (night). */
  winter: string;
  umbrella: string;
  lantern: string;
  /** Where the winter overlay's top-left goes. */
  beanie: readonly [number, number];
  /** The hand that holds the umbrella (front) and the one that carries the lantern (back). */
  handFront: readonly [number, number];
  handBack: readonly [number, number];
}

const CLASSIC_RIG: CharacterRig = {
  walkFrames: 4,
  walkFps: 9,
  head: { idle: [0, 1], walk: [1, 0, 1, 0], jump: 0, look: 0 },
  winter: 'npc.winter',
  umbrella: 'npc.umbrella',
  lantern: 'npc.lantern',
  beanie: [0, 0],
  handFront: [11, 15],
  handBack: [3, 15]
};

const HERO_RIG: CharacterRig = {
  walkFrames: 8,
  walkFps: 12,
  head: { idle: [0, 0], walk: [0, 1, 1, 0, 0, 1, 1, 0], jump: 0, look: 0 },
  winter: 'hero.winter',
  umbrella: 'hero.umbrella',
  lantern: 'hero.lantern',
  beanie: [10, 1],
  handFront: [11, 18],
  handBack: [9, 18]
};

const RIGS: Record<string, CharacterRig> = { hero: HERO_RIG, npc: CLASSIC_RIG };

export const rigOf = (skin: string): CharacterRig => RIGS[skin] ?? CLASSIC_RIG;
