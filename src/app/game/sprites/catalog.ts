/**
 * The art catalog: which sprite each part of the game uses, in one place.
 *
 * Three ways to change a drawing, from the quickest to the freest:
 *  1. Point an entry below to another sprite id (every id is listed in Settings → Sprites).
 *  2. Redraw that id: its pixel map lives in `library/*.sprites.ts` (trees, bushes and rocks are
 *     generated in `procedural/`).
 *  3. Swap it for a PNG: export it from Settings → Sprites, redraw it in any pixel editor, save it in
 *     `public/assets/sprites/` and register it in `public/assets/sprites/overrides.json`.
 *
 * Where each piece of scenery stands (trees, lamps, fences...) is the map in `world/layout.ts`,
 * which takes its sprites from here.
 */
export const ART = {
  /** Sprite prefixes: every pose is `<prefix>.idle`, `.walk`, `.walk-up`, `.walk-down`, `.jump`, `.look-up`, `.look-down`. */
  characters: {
    player: 'hero',
    matheus: 'npc',
    /** The villagers stand still (one pose each). */
    guard: 'npc.guard',
    vendor: 'npc.vendor',
    dev: 'npc.dev',
    /** The dev in the rain, holding the hero's umbrella. */
    devRain: 'npc.dev-rain'
  },
  /** Worn over the characters by the weather and the time of day. */
  accessories: {
    /** Worn by the player and Matheus (named in sprites/rigs.ts); the guard and the dev share the umbrella. */
    winter: 'hero.winter',
    umbrella: 'hero.umbrella',
    lantern: 'hero.lantern',
    /** The player sitting on the bench (the bench is off the map for now). */
    sit: 'hero.sit'
  },
  /** One landmark per place on the map. */
  places: {
    home: 'landmark.campfire',
    about: 'landmark.cabin',
    contact: 'landmark.mailbox',
    career: 'landmark.statue',
    projects: 'landmark.board',
    cv: 'landmark.chest',
    fishing: 'landmark.bridge'
  },
  critters: {
    cat: 'critter.cat',
    sparrow: 'critter.sparrow',
    butterfly: 'critter.butterfly',
    butterflyBlue: 'critter.butterfly-blue',
    fish: 'critter.fish'
  },
  /** Small objects around the places. */
  props: {
    billboard: { pt: 'prop.billboard.pt', en: 'prop.billboard.en' },
    lamp: 'prop.lamp',
    sign: 'prop.sign',
    fence: 'prop.fence',
    log: 'prop.log',
    snowman: 'prop.snowman',
    pumpkin: 'prop.pumpkin',
    sunflower: 'prop.sunflower',
    flowers: 'prop.flowers',
    mushrooms: 'prop.mushrooms',
    leafpile: 'prop.leafpile',
    pebbles: 'prop.pebbles',
    /** The village: the guild house behind the quest board, a watchtower at each end and the fence between. */
    guild: 'landmark.guild',
    tower: 'prop.tower',
    villageFence: ['prop.village-fence.a', 'prop.village-fence.b', 'prop.village-fence.c'],
    villageFencePost: 'prop.village-fence.post',
    /** The square around the statue. */
    bench: 'prop.bench',
    fountain: 'prop.fountain',
    /** The vendor's coffee stall (frame 1: its counter front, drawn over him). */
    stall: 'prop.stall',
    /** Where the chest is buried (mound with the shovel, the dug hole, the hole's near wall). */
    digSpot: 'prop.dig-spot',
    /** The "!" over places not visited yet. */
    marker: 'prop.marker'
  },
  /** Trees, bushes and rocks: each kind has a few variations. */
  scenery: {
    pine: ['tree.pine.0', 'tree.pine.1', 'tree.pine.2'],
    /** 84, 100 and 116 px; [2] is the pink cherry. */
    oak: ['tree.oak.0', 'tree.oak.1', 'tree.oak.2', 'tree.oak.3'],
    blossom: ['tree.blossom.0'],
    bush: ['tree.bush.0', 'tree.bush.1', 'tree.bush.2'],
    /** The smaller, cooler trees of the middle row, behind the buildings. */
    mid: ['tree.mid.oak', 'tree.mid.pine'],
    boulder: ['prop.boulder.0', 'prop.boulder.1']
  },
  /**
   * Interface icons by name (`<app-icon name="close">`, hotbar, achievements, skills...).
   * Point a name to another sprite to change that icon everywhere.
   */
  /** The big scenery (sprites too, so a PNG can replace them). */
  sky: {
    sun: 'scenery.sun',
    moon: 'scenery.moon',
    cloud: 'scenery.cloud',
    ground: 'scenery.ground'
  },
  icons: {
    matheus: 'icon.matheus',
    campfire: 'icon.campfire',
    cabin: 'icon.cabin',
    hero: 'icon.hero',
    sword: 'icon.sword',
    statue: 'icon.statue',
    letter: 'icon.letter',
    chest: 'icon.chest',
    trophy: 'icon.trophy',
    dice: 'icon.dice',
    star: 'icon.star',
    heart: 'icon.heart',
    drop: 'icon.drop',
    boot: 'icon.boot',
    map: 'icon.map',
    storm: 'icon.storm',
    leaf: 'icon.leaf',
    flower: 'icon.flower',
    sun: 'icon.sun',
    moon: 'icon.moon',
    cloud: 'icon.cloud',
    rain: 'icon.rain',
    snow: 'icon.snow',
    blizzard: 'icon.blizzard',
    fog: 'icon.fog',
    wind: 'icon.wind',
    clear: 'icon.clear',
    dawn: 'icon.dawn',
    dusk: 'icon.dusk',
    globe: 'icon.globe',
    'flat-earth': 'icon.flat-earth',
    gamepad: 'icon.gamepad',
    close: 'icon.close',
    download: 'icon.download',
    external: 'icon.external',
    copy: 'icon.copy',
    linkedin: 'icon.linkedin',
    github: 'icon.github',
    pin: 'icon.pin',
    calendar: 'icon.calendar',
    briefcase: 'icon.briefcase',
    cap: 'icon.cap',
    scroll: 'icon.scroll',
    check: 'icon.check',
    lock: 'icon.lock',
    gear: 'icon.gear',
    monitor: 'icon.monitor',
    database: 'icon.database',
    rocket: 'icon.rocket',
    blueprint: 'icon.blueprint',
    compass: 'icon.compass',
    fish: 'icon.fish',
    rod: 'icon.rod',
    crown: 'icon.crown',
    notebook: 'icon.notebook',
  } as Record<string, string>
} as const;

/** The sprite an icon name stands for: `'close'` or `'icon.close'` → the catalog entry. */
export function iconSprite(name: string): string {
  const short = name.startsWith('icon.') ? name.slice(5) : name.includes('.') ? null : name;
  if (short === null) return name;
  return ART.icons[short] ?? `icon.${short}`;
}
