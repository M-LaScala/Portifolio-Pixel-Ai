import type { AchievementId } from '../../core/achievements/achievements.service';
import type { Atmosphere, Season } from '../../core/atmosphere/atmosphere.model';
import type { Ambience, Sfx } from '../../core/audio/audio.service';
import type { Lang } from '../../core/i18n/lang';
import { RGB, css, mix } from '../engine/color';
import { bayer, clamp, mulberry32 } from '../engine/random';
import { SEASON_TOKENS } from '../sprites/palettes';
import { outline } from '../sprites/sprite-baker';
import type { SpriteRegistry } from '../sprites/sprite-registry.service';
import { Critters } from './critters';
import { DrawSprite, GlowDraw, Hit, Light, SpriteBox, SpriteOptions, blit, canvas2d, swayBlit } from './draw';
import { Hero, RUN_SPEED } from './hero';
import { WorldInput } from './input';
import { Npc } from './npc';
import {
  FOUNTAIN_X,
  LOCATIONS,
  LOCATION_ORDER,
  LocationId,
  SCENERY,
  SceneryItem,
  LOOP_WIDTH,
  LOOP_X0,
  RIVER,
  loopScreenX,
  backForest,
  STALL_X,
  VILLAGERS,
  VillagerId
} from './layout';
import { Mood, lerpMood, moodFor } from './mood';
import { ParticleSystem, WeatherSystem } from './particles';
import { SkyRenderer } from './sky';
import { BACKDROP, CLOUD_COUNT, GROUND_DEPTH, GROUND_LIP, GROUND_X0, GroundStrip, RIVER_ROWS, buildSnowCover } from './terrain';
import { ART } from '../sprites/catalog';
import { Lake } from './water';
import { FishingGame, FishingState } from './fishing';
import type { CatchId } from '../../core/fishing/fishing.model';

/** Things by the path you can use with E besides the places: the villagers. */
export type Thing = VillagerId;

export interface EngineCallbacks {
  navigate(id: LocationId): void;
  hover(id: LocationId | null): void;
  nearby(id: LocationId | null): void;
  /** A villager is within reach (when no place is). */
  nearbyThing(thing: Thing | null): void;
  /** Hovering Michael Jackson (his name tag). */
  hoverCat(hovered: boolean): void;
  /** A villager says something: `line` is an index into their lines, or -1 for a random one. */
  say(id: VillagerId, line: number): void;
  /** The chest was dug up (once per visit). */
  dug(): void;
  achievement(id: AchievementId): void;
  sfx(sfx: Sfx): void;
  ambience(ambience: Ambience): void;
  /** The player walked the hero out of a place he was inside (keys, Space or a tap): its window should close. */
  leftPlace(id: LocationId): void;
  /** The fishing game changed phase (null: the hero put the rod away). */
  fishing(state: FishingState | null): void;
  /** Something was landed: log it in the notebook. Returns true the first time. */
  landed(id: CatchId): boolean;
  /** Accessibility: reel with one press to pull and another to let go, instead of holding. */
  toggleReel(): boolean;
}

export interface ViewInsets {
  /** CSS pixels covered by UI on the right (desktop side panel). */
  right: number;
  /** CSS pixels covered by UI at the bottom (mobile sheet). */
  bottom: number;
}

const FLAME = ['#fff6c8', '#ffd36b', '#ff9a3a', '#e0503a', '#8a3a3a'] as const;
const SMOKE = ['#8a8494', '#77727f', '#625e6a', '#4f4b56'] as const;
const OUTLINE_COLOR = '#ffd84a';
const CAMPFIRE_LIGHT: RGB = [255, 170, 90];
const LAMP_LIGHT: RGB = [255, 214, 140];
const WINDOW_LIGHT: RGB = [255, 196, 110];
/** Rows of soil under the grass lip drawn again over a scenery item that stands in the ground. */
const IN_GROUND_SOIL = 2;
/** Seconds the hero digs before the buried chest shows up. */
const DIG_TIME = 1.1;
/** How close the hero must stand to talk to a villager. */
const THING_REACH = 16;
/** The chest sits this deep in the dug hole. */
const CHEST_SINK = 8;
/** Lantern light, and where the lights are found in each sprite (glow pixels, measured once). */
const LANTERN_LIGHT: RGB = [255, 200, 120];
/** Cool moonlight around the villagers and the cat at night, so they don't vanish into the dark. */
const MOON_LIGHT: RGB = [150, 176, 232];
/** After the rod is put away, taps on the world are ignored for this long (ms): a second click on
    "Notebook" or "Leave" lands on the world, their panel being gone, and sent the hero walking off. */
const QUIET_TIME = 500;
const LIT_SPRITES = new Set<string>([ART.props.tower, ART.props.guild, ART.props.stall, ART.places.fishing]);
/** What bends in the wind: the trees, the bushes and the flowers. */
const SWAYS = new Set<string>([
  ...ART.scenery.pine,
  ...ART.scenery.oak,
  ...ART.scenery.blossom,
  ...ART.scenery.bush,
  ART.props.flowers,
  ART.props.sunflower
]);

/** Seconds up / down must be held before the view pans, so a quick tap only changes the pose. */
const LOOK_DELAY = 0.25;
/** How far the view pans when looking up / down, as a share of the screen height. */
const LOOK_PAN = 0.12;

/**
 * The living diorama behind the portfolio. Runs its own requestAnimationFrame loop (outside of
 * Angular's change detection) on a tiny low-resolution canvas that CSS scales up with crisp pixels.
 *
 * Frame pipeline: sky → clouds → three colour-graded layers (backdrop + landmarks + scenery, then
 * critters + characters + particles, then the foreground tufts), each followed by its own emissive
 * glows → light bloom → lake reflection → weather → fog → flashes → season dissolve.
 */
export class WorldEngine {
  // Canvases
  private readonly ctx: CanvasRenderingContext2D;
  private readonly world: CanvasRenderingContext2D;
  /** Critters, characters and particles: drawn over the world's lit windows and campfire. */
  private readonly actors: CanvasRenderingContext2D;
  private readonly mask: CanvasRenderingContext2D;
  private readonly light: CanvasRenderingContext2D;
  /** Where the mountain snow shows (winter, dusk and night): it is lifted in the light map so it stays pale. */
  private readonly snowLift: CanvasRenderingContext2D;
  private readonly snowMasks = new WeakMap<CanvasImageSource, HTMLCanvasElement>();
  private readonly clouds: CanvasRenderingContext2D;
  private readonly dissolve: CanvasRenderingContext2D;
  private readonly dissolveFrom: CanvasRenderingContext2D;
  private readonly bayerMasks: HTMLCanvasElement[] = [];

  // Viewport (internal pixels)
  private scale = 3;
  private W = 320;
  private H = 180;
  private groundY = 120;
  /** Camera x. It never wraps: it keeps counting laps so the parallax layers scroll on smoothly. */
  private camX = 0;
  /** World px of the laps walked (hero.x stays inside the loop; hero.x + loopShift is continuous). */
  private loopShift = 0;
  private look = 0;
  /** Vertical pan from looking up (+, more sky) or down (-, more river), in buffer pixels. */
  private lookY = 0;
  private gazeTime = 0;
  /** The place the hero is inside (hidden): he went in through its entrance and has not walked out yet. */
  private inside: LocationId | null = null;
  /** Walking up to a place's entrance to go in. */
  private goingIn: LocationId | null = null;
  /** The place he is stepping into, and the seconds before he disappears through its entrance. */
  private stepInto: LocationId | null = null;
  private stepIn = 0;
  /** Seconds the cabin door stays open. */
  private doorOpen = 0;
  private lastGaze = 0;
  private insets: ViewInsets = { right: 0, bottom: 0 };
  private insetsNow: ViewInsets = { right: 0, bottom: 0 };

  // World state
  private atmosphere: Atmosphere;
  private season: Season;
  /** Picks the billboard written in the visitor's language. */
  private lang: Lang = 'pt';
  private mood: Mood;
  private moodFrom: Mood;
  private moodTo: Mood;
  private moodT = 1;
  /** The cloud frames the tinted copies were made from (they change if a PNG replaces them). */
  private cloudSource: HTMLCanvasElement[] = [];
  private readonly cloudTinted: HTMLCanvasElement[] = [];
  private cloudKey = '';
  private readonly cloudSlots: { x: number; y: number; shape: number; speed: number }[] = [];
  private readonly scenery: SceneryItem[] = [...backForest(), ...SCENERY];
  private readonly shakes = new Map<number, number>();
  private readonly outlines = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  private readonly hero = new Hero(LOCATIONS.home.standX);
  /** Matheus, wandering around the campfire. */
  private readonly npc = new Npc();
  /** Screen y (internal px) of the top of Matheus' drawing, hat or umbrella included: his speech balloon sits on it. */
  private npcTop = 0;
  private readonly particles = new ParticleSystem(700);
  private readonly weather = new WeatherSystem();
  private readonly sky = new SkyRenderer();
  private readonly critters = new Critters();
  private readonly lake = new Lake();
  private chestOpen = false;
  /** The chest is dug up this visit; `digging` counts down the digging. */
  private chestDug = false;
  private digging = 0;
  private mailFlag = 0;
  private nearbyThingId: Thing | null = null;
  /** The fishing game, while the hero holds the rod on the bridge. */
  private fishing: FishingGame | null = null;
  /** Until then (performance.now()), taps do nothing: see QUIET_TIME. */
  private quietUntil = 0;
  private fishOnArrival = false;
  private catHovered = false;
  /** Seconds to the next time a villager mutters something. */
  private chatter = 4;
  /** Light spots of the lit sprites (centres of their glowing pixels), per sprite and frame. */
  private readonly lightSpots = new Map<HTMLCanvasElement, { x: number; y: number }[]>();
  private visited = new Set<LocationId>();
  private hoverId: LocationId | null = null;
  private hoverHit: Hit | null = null;
  private nearbyId: LocationId | null = null;
  private auroraTimer = 0;
  /** Gusts: 0..1 strength of the current one, its age and length, and the wait for the next. */
  private gust = 0;
  private gustAge = 0;
  private gustLength = 0;
  private nextGust = 8;
  /** Snow settled on the ground (0..1), its baked strip, and the hero's footprints in it. */
  private snowCover = 0;
  private snowStrip: GroundStrip | null = null;
  private snowLevel = -1;
  private readonly footprints: { x: number; age: number; side: number }[] = [];
  private footSide = 1;
  /** The mood with the wind of this frame (gusts included), for the weather particles. */
  private readonly windMood = {} as Mood;
  private nextBolt = 3;
  private dissolveT = 1;
  private time = 0;
  private ambienceTimer = 0;
  private stepsAwarded = false;
  private cssVars = '';

  // Per-frame scratch
  private hits: Hit[] = [];
  private lights: Light[] = [];
  /** Screen x of the campfire this frame (NaN when it is off screen), for the rim light on characters. */
  private fireX = NaN;
  private glows: GlowDraw[] = [];
  /**
   * Every sprite drawn this frame, with how many glows existed before it: a lit window is drawn after
   * its whole layer (it stays bright in the dark), so whatever was drawn later in front of it (the
   * quest board before the guild's windows) has to cut its glow.
   */
  private occluders: { ctx: CanvasRenderingContext2D; canvas: HTMLCanvasElement; img: SpriteBox['s']['images'][number]; x: number; y: number; w: number; h: number; flip: boolean; after: number }[] = [];
  /** The layer each glow was drawn on, by glow index. */
  private glowLayers: CanvasRenderingContext2D[] = [];
  private readonly glowCut = canvas2d();

  // Loop / input
  private raf = 0;
  private last = 0;
  private running = false;
  private reduced = false;
  private readonly input: WorldInput;
  /** The sprite drawer handed to the critters (bound once, not every frame). */
  private readonly drawSprite: DrawSprite = (...args) => this.sprite(...args);

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly host: HTMLElement,
    private readonly sprites: SpriteRegistry,
    private readonly callbacks: EngineCallbacks,
    atmosphere: Atmosphere
  ) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.world = canvas2d()[1];
    this.actors = canvas2d()[1];
    this.mask = canvas2d()[1];
    this.light = canvas2d()[1];
    this.snowLift = canvas2d()[1];
    this.clouds = canvas2d()[1];
    this.dissolve = canvas2d()[1];
    this.dissolveFrom = canvas2d()[1];
    for (let level = 0; level < 16; level++) {
      const [c, g] = canvas2d(4, 4);
      g.fillStyle = '#000';
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (bayer(x, y) * 16 > level) g.fillRect(x, y, 1, 1);
      this.bayerMasks.push(c);
    }
    const random = mulberry32(3);
    for (let i = 0; i < 9; i++) {
      this.cloudSlots.push({ x: random() * 900, y: random(), shape: i % CLOUD_COUNT, speed: 0.6 + random() * 0.8 });
    }

    this.atmosphere = atmosphere;
    this.season = atmosphere.season;
    this.mood = this.moodFrom = this.moodTo = moodFor(atmosphere);
    Object.assign(this.windMood, this.mood);
    this.snowCover = this.snowTarget() * 0.6;
    this.resize();
    this.camX = this.cameraTarget();
    this.input = new WorldInput(canvas, {
      hero: this.hero.input,
      inside: () => !!(this.inside || this.stepInto),
      leave: () => this.exitPlace(true),
      jump: () => {
        if (this.hero.jump()) this.callbacks.sfx('jump');
      },
      interact: () => this.interact(),
      konami: () => {
        this.celebrate();
        this.callbacks.achievement('konami');
        this.callbacks.sfx('star');
      },
      hover: (e) => {
        const at = e ? this.toWorld(e) : null;
        this.setHover(at ? this.hitTest(at.x, at.y) : null);
      },
      tap: (e) => this.onTap(e),
      fishing: () => !!this.fishing,
      fishPress: (down) => this.fishing?.press(down),
      stopFishing: () => this.stopFishing()
    });
  }

  // ───────────────────────────── Public API ─────────────────────────────

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      // rAF timestamps can be slightly older than performance.now(): never step backwards.
      const dt = clamp((now - this.last) / 1000, 0, 0.05);
      this.last = now;
      this.raf = requestAnimationFrame(loop);
      this.update(dt);
      this.render();
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy(): void {
    this.stop();
    this.input.destroy();
  }

  setReducedMotion(reduced: boolean): void {
    this.reduced = reduced;
  }

  setLang(lang: Lang): void {
    this.lang = lang;
  }

  setKeyboardEnabled(enabled: boolean): void {
    this.input.enabled = enabled;
    if (!enabled) Object.assign(this.hero.input, { left: false, right: false, run: false });
  }

  setInsets(insets: ViewInsets): void {
    this.insets = insets;
  }

  setVisited(visited: ReadonlySet<LocationId>): void {
    this.visited = new Set(visited);
  }

  setChestOpen(open: boolean): void {
    if (open && !this.chestOpen && this.chestDug) this.burst(LOCATIONS.cv.x, -6, 18, ['#fff6c8', '#ffd36b', '#8affff'], true);
    this.chestOpen = open;
  }

  /** The chest was already dug up earlier this visit. */
  setChestDug(dug: boolean): void {
    this.chestDug = dug;
  }

  /** A letter was sent: the mailbox flag goes up for a while. */
  sendLetter(): void {
    this.mailFlag = 8;
  }

  celebrate(): void {
    this.auroraTimer = 30;
  }

  /** While a conversation is open Matheus walks back to the fire and stays there. */
  setTalking(talking: boolean): void {
    this.npc.setTalking(talking);
  }

  setAtmosphere(next: Atmosphere): void {
    if (
      next.season === this.atmosphere.season &&
      next.time === this.atmosphere.time &&
      next.weather === this.atmosphere.weather
    ) {
      return;
    }
    const seasonChanged = next.season !== this.season;
    this.atmosphere = next;
    this.moodFrom = this.mood;
    this.moodTo = moodFor(next);
    this.moodT = this.reduced ? 1 : 0;
    if (this.reduced) this.mood = this.moodTo;
    if (seasonChanged) {
      if (!this.reduced) {
        const from = this.dissolveFrom.canvas;
        from.width = this.W;
        from.height = this.H;
        this.dissolveFrom.drawImage(this.canvas, 0, 0);
        this.dissolveT = 0;
      }
      this.season = next.season;
      this.sprites.trim(next.season);
    }
  }

  /** Walks (or runs, if far) to a landmark. `instant` places the hero there directly. */
  travelTo(id: LocationId | null, instant = false): void {
    if (!id) return;
    this.fishOnArrival = false;
    this.stopFishing();
    const loc = LOCATIONS[id];
    // Places like the cabin and the cave are entered: walk up to the entrance and go in.
    const enter = loc.enter === true;
    if (this.inside === id || this.stepInto === id) return;
    this.exitPlace();
    const stand = enter ? loc.x : loc.standX;
    const facing = loc.x >= loc.standX ? 1 : -1;
    if (instant || this.reduced) {
      this.hero.teleport(stand, facing);
      this.goingIn = null;
      if (enter) this.inside = id;
      if (instant) {
        this.look = 0;
        this.insetsNow = { ...this.insets };
        this.groundY = this.groundTarget();
        this.camX = this.cameraTarget();
      }
      return;
    }
    const distance = Math.abs(stand - this.hero.x);
    if (distance < 1) {
      if (enter) this.goIn(id);
      return;
    }
    const speed = clamp(distance / 1.1, 70, 600);
    this.goingIn = enter ? id : null;
    this.hero.travelTo(stand, speed, facing);
  }

  /**
   * Brings the hero out through the entrance of the place he is in (closing its window, walking away,
   * travelling elsewhere). `byPlayer`: he was walked out (keys, Space, a tap), so its window closes too.
   * `unless`: stay put if that is the place he is in.
   */
  exitPlace(byPlayer = false, unless: LocationId | null = null): void {
    const id = this.inside ?? this.stepInto;
    if (id && id === unless) return;
    this.goingIn = null;
    if (!id) return;
    this.inside = null;
    this.stepInto = null;
    this.stepIn = 0;
    this.hero.teleport(LOCATIONS[id].x, 1);
    this.entranceFx(id);
    if (byPlayer) this.callbacks.leftPlace(id);
  }

  private goIn(id: LocationId): void {
    this.goingIn = null;
    // Stand in the entrance (dropping any walk that was still under way) and step in.
    this.hero.teleport(LOCATIONS[id].x, this.hero.facing);
    this.stepInto = id;
    this.stepIn = this.reduced ? 0.01 : 0.2;
    this.entranceFx(id);
  }

  /** The cabin door swings open with a creak; elsewhere, just a footstep. */
  private entranceFx(id: LocationId): void {
    if (id === 'about') {
      this.doorOpen = 0.5;
      this.callbacks.sfx('door');
    } else {
      this.callbacks.sfx('step');
    }
  }

  resize(): void {
    const rect = this.host.getBoundingClientRect();
    const vw = Math.max(1, rect.width || window.innerWidth);
    const vh = Math.max(1, rect.height || window.innerHeight);
    // Each game pixel is a whole number of *screen* pixels (2x, 3x, 4x...), counting the display's
    // pixel ratio: with Windows at 125% or 150%, or on phones, a whole number of CSS pixels would
    // still land on uneven screen pixels and the art would come out with rows of different sizes.
    const dpr = window.devicePixelRatio || 1;
    let device = clamp(Math.round((vh * dpr) / 270), 2, 12);
    while (device > 2 && (vw * dpr) / device < 200) device--;
    const scale = device / dpr;
    this.scale = scale;
    this.W = Math.ceil(vw / scale);
    this.H = Math.ceil(vh / scale);
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    this.canvas.style.width = `${(this.W * device) / dpr}px`;
    this.canvas.style.height = `${(this.H * device) / dpr}px`;
    for (const ctx of [this.world, this.actors, this.mask, this.light, this.snowLift, this.clouds, this.dissolve]) {
      ctx.canvas.width = this.W;
      ctx.canvas.height = this.H;
      ctx.imageSmoothingEnabled = false;
    }
    this.ctx.imageSmoothingEnabled = false;
    this.lake.resize(this.W, this.H);
    this.groundY = this.groundTarget();
  }

  // ───────────────────────────── Setup ─────────────────────────────

  /**
   * Height of the ground line. With nothing covering the bottom of the screen the lake gets ~30%;
   * when UI covers the bottom (dialogue, mobile sheet) the horizon rises to sit just above it.
   */
  private groundTarget(): number {
    const covered = this.insetsNow.bottom / this.scale;
    const visibleH = this.H - covered;
    const free = this.H > this.W * 1.15 ? 0.62 : 0.7;
    const ratio = covered > 1 ? Math.max(free, 0.86) : free;
    const base = Math.round(Math.max(70, Math.min(this.H * free, visibleH * ratio)));
    // Looking up / down moves the horizon; keep a strip of river and of land in view either way.
    return Math.round(clamp(base + this.lookY, 48, this.H - GROUND_DEPTH - 6));
  }

  private cameraTarget(): number {
    const visibleW = this.W - this.insetsNow.right / this.scale;
    // The world loops, so there is no end to clamp the camera against.
    return this.hero.x + this.loopShift + this.look + 10 - visibleW / 2;
  }

  // ───────────────────────────── Update ─────────────────────────────

  private update(dt: number): void {
    this.time += dt;

    // Mood transition
    if (this.moodT < 1) {
      this.moodT = Math.min(1, this.moodT + dt / 1.6);
      const t = this.moodT * this.moodT * (3 - 2 * this.moodT);
      this.mood = lerpMood(this.moodFrom, this.moodTo, t);
    }
    if (this.dissolveT < 1) this.dissolveT = Math.min(1, this.dissolveT + dt / 0.9);

    // Looking up / down pans the view after a short hold: more sky, or more river.
    const gaze = this.inside ? 0 : this.hero.gaze;
    this.gazeTime = gaze !== 0 && gaze === this.lastGaze ? this.gazeTime + dt : 0;
    this.lastGaze = gaze;
    const pan = gaze !== 0 && this.gazeTime >= LOOK_DELAY ? -gaze * Math.round(this.H * LOOK_PAN) : 0;
    this.lookY = this.reduced || Math.abs(pan - this.lookY) < 0.25 ? pan : this.lookY + (pan - this.lookY) * Math.min(1, dt * 4);

    // Insets / horizon animate toward their targets
    const k = this.reduced ? 1 : Math.min(1, dt * 6);
    this.insetsNow = {
      right: this.insetsNow.right + (this.insets.right - this.insetsNow.right) * k,
      bottom: this.insetsNow.bottom + (this.insets.bottom - this.insetsNow.bottom) * k
    };
    const gy = this.groundTarget();
    this.groundY = Math.abs(gy - this.groundY) < 0.5 ? gy : this.groundY + (gy - this.groundY) * k;
    this.groundY = Math.round(this.groundY * 2) / 2;

    // Entrances: the hero steps in a moment after reaching one; walking (A/D) brings him back out.
    this.doorOpen = Math.max(0, this.doorOpen - dt);
    if (this.stepIn > 0) {
      this.stepIn -= dt;
      if (this.stepIn <= 0) {
        this.stepIn = 0;
        this.inside = this.stepInto;
        this.stepInto = null;
      }
    }
    if (this.hero.input.left || this.hero.input.right) {
      this.goingIn = null;
      this.fishOnArrival = false;
      this.exitPlace(true);
      // Walking off puts the rod away.
      this.stopFishing();
    }
    this.fishing?.update(dt);

    // Hero
    this.hero.update(dt, -Infinity, Infinity, {
      step: () => {
        if (this.hero.speed > RUN_SPEED * 0.9) this.dust(this.hero.x - this.hero.facing * 3, 2);
        this.footprint();
        this.callbacks.sfx(this.stepSfx());
      },
      land: () => {
        this.dust(this.hero.x, 5);
        this.callbacks.sfx(this.stepSfx());
      },
      arrived: () => {
        if (this.goingIn && Math.abs(this.hero.x - LOCATIONS[this.goingIn].x) < 1) this.goIn(this.goingIn);
        if (!this.chestDug && !this.digging && Math.abs(this.hero.x - LOCATIONS.cv.standX) < 2) this.startDig();
        if (this.fishOnArrival && Math.abs(this.hero.x - LOCATIONS.fishing.standX) < 1) this.fish();
        this.fishOnArrival = false;
      }
    });
    if (!this.stepsAwarded && this.hero.playerDistance > 24) {
      this.stepsAwarded = true;
      this.callbacks.achievement('first-steps');
    }
    // Past either end of the map the world goes on: the hero re-enters the loop from the other end
    // while the camera keeps going, so nothing on screen jumps.
    if (this.hero.x < LOOP_X0 || this.hero.x >= LOOP_X0 + LOOP_WIDTH) {
      const shift = this.hero.x < LOOP_X0 ? LOOP_WIDTH : -LOOP_WIDTH;
      this.hero.x += shift;
      if (this.hero.target !== null) this.hero.target += shift;
      this.loopShift -= shift;
      this.callbacks.achievement('flat-earth');
    }
    this.look += ((this.hero.moving ? this.hero.facing * 22 : 0) - this.look) * Math.min(1, dt * 1.6);
    this.npc.update(dt, this.hero.x, this.reduced);

    // Camera
    const target = this.cameraTarget();
    this.camX = this.reduced ? target : this.camX + (target - this.camX) * Math.min(1, dt * 5);

    // Nearby landmark
    const near = LOCATION_ORDER.find((id) => Math.abs(this.hero.x - LOCATIONS[id].standX) < LOCATIONS[id].reach) ?? null;
    if (near !== this.nearbyId) {
      this.nearbyId = near;
      this.callbacks.nearby(near);
    }
    const thing = near || this.inside ? null : this.thingNear();
    if (thing !== this.nearbyThingId) {
      this.nearbyThingId = thing;
      this.callbacks.nearbyThing(thing);
    }
    this.updateVillagers(dt);
    if (this.digging > 0) this.updateDig(dt);

    this.critters.update(dt, {
      heroX: this.hero.x,
      heroMoving: this.hero.moving,
      mood: this.mood,
      camX: this.camX,
      W: this.W,
      groundY: this.groundY,
      reduced: this.reduced,
      ripple: (x, depth, max) => this.lake.ripple(x, depth, max),
      splash: () => this.callbacks.sfx('splash')
    });
    this.updateGusts(dt);
    this.updateSnow(dt);
    this.updateEffects(dt);
    this.updateAmbientParticles(dt);
    this.particles.update(dt, this.windNow);
    this.weather.update(dt, this.windMood, this.W, this.H, this.groundY, Math.round(this.camX), this.reduced, (x, water) =>
      this.rainSplash(x, water)
    );
    this.sky.update(dt);
    this.lake.update(dt);
    for (const [i, t] of this.shakes) {
      if (t - dt <= 0) this.shakes.delete(i);
      else this.shakes.set(i, t - dt);
    }
    if (this.mailFlag > 0) this.mailFlag -= dt;

    // Weather events
    this.auroraTimer = Math.max(0, this.auroraTimer - dt);
    this.sky.aurora += ((this.auroraTimer > 0 ? Math.max(0.35, this.mood.darkness) : 0) - this.sky.aurora) * Math.min(1, dt);
    if (this.mood.storm > 0.5) {
      this.nextBolt -= dt;
      if (this.nextBolt <= 0) {
        this.nextBolt = 4 + Math.random() * 9;
        this.sky.lightning(this.W, this.groundY, this.reduced ? 0.25 : 1);
        setTimeout(() => this.callbacks.sfx('thunder'), 250 + Math.random() * 900);
      }
    }

    this.ambienceTimer -= dt;
    if (this.ambienceTimer <= 0) {
      this.ambienceTimer = 0.5;
      const m = this.mood;
      const fireDistance = Math.abs(loopScreenX(LOCATIONS.home.x, this.camX + this.W / 2, 0));
      this.callbacks.ambience({
        rain: m.rain,
        wind: Math.abs(this.windNow),
        storm: m.storm > 0.5,
        birds: m.darkness < 0.4 && m.rain === 0 && this.season !== 'winter',
        crickets: m.darkness > 0.5 && m.rain === 0 && this.season !== 'winter',
        fire: clamp(1 - fireDistance / 260),
        water: m.frozen > 0.5 ? 0 : Math.max(clamp(1 - Math.abs(this.hero.x - FOUNTAIN_X) / 90), clamp(1 - Math.abs(this.hero.x - (RIVER.x0 + RIVER.x1) / 2) / 130)),
        cafe: clamp(1 - Math.abs(this.hero.x - STALL_X) / 80),
        cat: clamp(1 - Math.abs(this.hero.x - this.critters.catX) / 40),
        season: this.season,
        night: m.darkness > 0.6
      });
    }
  }

  /** Campfire flames and smoke, chimney smoke, treasure sparkles and the hidden crystal's hint. */
  private updateEffects(dt: number): void {
    // Campfire flames, embers and smoke
    const fireX = LOCATIONS.home.x;
    const flameRate = (this.mood.rain > 0.5 ? 26 : 40) * (this.reduced ? 0.5 : 1);
    if (Math.random() < flameRate * dt * 2) {
      for (let i = 0; i < 2; i++) {
        this.particles.emit({
          x: fireX + (Math.random() - 0.5) * 8,
          y: -6,
          vx: (Math.random() - 0.5) * 4,
          vy: -16 - Math.random() * 16,
          life: 0.35 + Math.random() * 0.45,
          color: FLAME[0],
          ramp: FLAME,
          size: Math.random() < 0.5 ? 2 : 1,
          glow: true,
          behind: true,
          sway: 5
        });
      }
    }
    if (Math.random() < dt * 3) {
      this.particles.emit({ x: fireX + (Math.random() - 0.5) * 6, y: -11, vx: (Math.random() - 0.5) * 8, vy: -30, life: 1.4, color: '#ffd36b', glow: true, behind: true, sway: 10, shape: 'spark' });
    }
    if (Math.random() < dt * 5) {
      this.particles.emit({ x: fireX, y: -17, vx: this.mood.wind * 6, vy: -10, life: 2.4, color: SMOKE[0], ramp: SMOKE, size: 2, behind: true, sway: 4 });
    }
    // Chimney smoke while the hero is inside the cabin
    if (this.inside === 'about' && Math.random() < dt * (this.reduced ? 2 : 4)) {
      this.particles.emit({
        x: LOCATIONS.about.x + 22 + (Math.random() - 0.5) * 2,
        y: -88,
        vx: 3 + this.mood.wind * 10,
        vy: -9,
        life: 3,
        color: SMOKE[0],
        ramp: SMOKE,
        size: 2,
        sway: 3
      });
    }
    // Treasure sparkles
    if (this.chestOpen && Math.random() < dt * 8) {
      this.particles.emit({ x: LOCATIONS.cv.x + (Math.random() - 0.5) * 14, y: -10 - Math.random() * 6, vy: -8, life: 0.9, color: Math.random() < 0.5 ? '#fff6c8' : '#8affff', glow: true, shape: 'spark' });
    }
  }

  private updateAmbientParticles(dt: number): void {
    const m = this.mood;
    const tokens = SEASON_TOKENS[this.season];
    const amount = (m.leaves + m.petals) * (this.reduced ? 0.4 : 1);
    if (amount > 0 && Math.random() < amount * dt * 4) {
      const petal = m.petals > m.leaves;
      const palette = petal
        ? [tokens.leafB2, tokens.leafB3, tokens.flowerC]
        : [tokens.leaf1, tokens.leaf2, tokens.leafB2, tokens.leafC2];
      this.particles.emit({
        x: this.camX + Math.random() * (this.W + 60) - 30 - m.wind * 40,
        y: -this.groundY + Math.random() * 30,
        vy: 9 + Math.random() * 8,
        life: 12,
        color: palette[Math.floor(Math.random() * palette.length)],
        sway: 10,
        shape: 'leaf'
      });
    }
  }

  // ───────────────────────────── Render ─────────────────────────────

  private render(): void {
    const { W, H } = this;
    const ctx = this.ctx;
    const m = this.mood;
    const camX = Math.round(this.camX);
    const groundY = Math.round(this.groundY);
    const waterTop = groundY + GROUND_DEPTH;
    this.hits = [];
    this.lights = [];
    this.glows = [];
    this.occluders = [];
    this.glowLayers = [];
    this.fireX = NaN;

    // 1. Sky + clouds
    ctx.globalCompositeOperation = 'source-over';
    this.sky.draw(ctx, m, W, waterTop, this.time, camX, this.sprites.get(ART.sky.sun, this.season), this.sprites.get(ART.sky.moon, this.season));
    this.drawClouds(ctx, m, camX, groundY);
    this.sky.drawBolts(ctx);

    // 2. World layers, graded by the same light map. Glows (lit windows, the campfire, lanterns) are
    // emissive, so they are drawn after their own layer and before the next: a character walking past
    // a lit window covers it, and the foreground tufts cover both.
    const w = this.world;
    w.clearRect(0, 0, W, H);
    // Each distant layer is hazed on its own buffer (aerial perspective), then stacked.
    // Fog thickens the haze with distance: the far ridges fade into it, the near layers much less.
    const hazeAmount = 0.5 + m.hazeStrength + m.fog * 0.9;
    const layerCtx = this.dissolve;
    // Winter dusk and night darken the whole scene, which would turn the snowy peak into brown
    // rock: record where the snow shows (nearer layers cut it out) and lift it in the light map.
    const liftSnow = this.season === 'winter' && m.darkness > 0.15;
    if (liftSnow) this.snowLift.clearRect(0, 0, W, H);
    for (const layer of BACKDROP) {
      const tile = this.sprites.get(layer.id, this.season).frames[0];
      const offset = ((Math.round(camX * layer.parallax) % tile.width) + tile.width) % tile.width;
      const y = groundY + layer.sink - tile.height;
      layerCtx.clearRect(0, 0, W, H);
      for (let x = -offset; x < W; x += tile.width) layerCtx.drawImage(tile, x, y);
      if (liftSnow) {
        const snow = layer.id === 'scenery.mountains' ? this.snowMask(tile) : null;
        this.snowLift.globalCompositeOperation = snow ? 'source-over' : 'destination-out';
        for (let x = -offset; x < W; x += tile.width) this.snowLift.drawImage(snow ?? tile, x, y);
        this.snowLift.globalCompositeOperation = 'source-over';
      }
      this.underBridge(layerCtx, tile, offset, y, camX, groundY, layer.parallax);
      this.haze(layerCtx, m.haze, layer.haze * hazeAmount);
      w.drawImage(layerCtx.canvas, 0, 0);
    }
    layerCtx.clearRect(0, 0, W, H);
    this.drawScenery(layerCtx, 'back', camX, groundY);
    this.haze(layerCtx, m.haze, 0.07 * hazeAmount);
    w.drawImage(layerCtx.canvas, 0, 0);
    if (liftSnow) this.cutSnowLift(layerCtx);
    const ground = this.sprites.get(ART.sky.ground, this.season).frames[0];
    const groundW = ground.width;
    const groundX = ((((GROUND_X0 - camX) % groundW) + groundW) % groundW) - groundW;
    for (let x = groundX; x < W; x += groundW) w.drawImage(ground, x, groundY - GROUND_LIP);
    this.drawSnowCover(w, camX, groundY);
    this.drawRiver(w, camX, groundY);
    // Tall scenery (the watchtowers, big trees) reaches up in front of the peaks: it goes on its own
    // buffer first so it can cut the snow lift, or it would be lit where it covers the snow.
    const near = liftSnow ? this.mask : w;
    if (liftSnow) near.clearRect(0, 0, W, H);
    this.drawScenery(near, 'behind', camX, groundY);
    this.drawVillagers(near, camX, groundY);
    this.drawLandmarks(near, camX, groundY);
    this.drawScenery(near, 'main', camX, groundY);
    if (liftSnow) {
      w.drawImage(near.canvas, 0, 0);
      this.cutSnowLift(near);
    }
    // The campfire's smoke rises behind whoever stands by the fire.
    this.particles.draw(w, camX, groundY, false, true);
    const worldGlows = this.glows.length;
    const actors = this.actors;
    actors.clearRect(0, 0, W, H);
    this.critters.draw(actors, this.drawSprite, camX, groundY, W, this.time, m, this.catHovered);
    // The black cat, in a little moonlight (it was a hole in the dark at night).
    this.lights.push({ x: loopScreenX(this.critters.catX, camX, W), y: groundY - 6, r: 14, color: MOON_LIGHT, power: 0.55 });
    this.npcTop = this.drawCharacter(actors, this.npc.body, camX, groundY);
    if (!this.inside) this.drawCharacter(actors, this.hero, camX, groundY);
    if (this.fishing) this.fishing.drawWorld(actors, this.fishingView(camX, groundY));
    this.particles.draw(actors, camX, groundY, false);
    const actorGlows = this.glows.length;
    const front = this.dissolve;
    front.clearRect(0, 0, W, H);
    this.drawDugChest(front, camX, groundY);
    this.drawScenery(front, 'front', camX, groundY);
    if (liftSnow) {
      this.cutSnowLift(actors);
      this.cutSnowLift(front);
    }
    this.dimHiddenLights();
    if (this.buildLightMap(m)) {
      if (liftSnow) this.liftSnowInLightMap(m);
      for (const layer of [w, actors, front]) this.applyLightMap(layer);
    }

    // 3. Layers and their emissive glows (lights stay bright in the dark)
    ctx.drawImage(w.canvas, 0, 0);
    this.drawGroundPools(ctx, m, groundY);
    this.drawGlows(ctx, m, 0, worldGlows);
    // Flames and sparks are emissive but belong to the campfire: characters pass in front of them.
    this.particles.draw(ctx, camX, groundY, true, true);
    ctx.drawImage(actors.canvas, 0, 0);
    this.drawFireRim(ctx, m);
    this.drawGlows(ctx, m, worldGlows, actorGlows);
    ctx.drawImage(front.canvas, 0, 0);
    this.drawGlows(ctx, m, actorGlows, this.glows.length);
    this.drawBloom(ctx, m);
    this.particles.draw(ctx, camX, groundY, true);
    this.weather.drawFireflies(ctx, m.fireflies, camX, W, groundY);

    // 4. Lake
    this.lake.draw(ctx, this.canvas, m, camX, waterTop, W, H, this.time);
    this.critters.drawFish(ctx, this.sprites.get(ART.critters.fish, this.season), camX, waterTop, W);
    if (this.fishing) {
      this.fishing.drawUi(ctx, this.fishingView(camX, groundY));
    }

    // 5. Weather, fog, flashes
    this.weather.drawRain(ctx, this.windMood);
    this.weather.drawSnow(ctx, groundY, H);
    this.weather.drawWind(ctx);
    this.weather.drawFog(ctx, m, W, groundY, this.time, camX);
    if (this.sky.flashLevel > 0) {
      ctx.globalAlpha = this.sky.flashLevel * 0.45;
      ctx.fillStyle = '#e8f0ff';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    // 6. Season change: the old frame dissolves away with an ordered-dither pattern
    if (this.dissolveT < 1) {
      const level = Math.floor(this.dissolveT * 16);
      const d = this.dissolve;
      d.globalCompositeOperation = 'copy';
      d.drawImage(this.dissolveFrom.canvas, 0, 0);
      d.globalCompositeOperation = 'destination-in';
      const pattern = d.createPattern(this.bayerMasks[Math.min(15, level)], 'repeat');
      if (pattern) {
        d.fillStyle = pattern;
        d.fillRect(0, 0, W, H);
      }
      d.globalCompositeOperation = 'source-over';
      ctx.drawImage(d.canvas, 0, 0);
    }

    // DOM overlay sync (labels positioned with CSS variables)
    const npcX = Math.round(this.npc.body.x);
    const catX = Math.round(this.critters.catX);
    const vars = `${this.scale}|${camX}|${this.loopShift}|${groundY}|${Math.round(this.hero.x)}|${npcX}|${this.npcTop}|${catX}`;
    if (vars !== this.cssVars) {
      this.cssVars = vars;
      const style = this.host.style;
      style.setProperty('--s', String(this.scale));
      // Name tags sit at fixed map x: measure them against the camera of the hero's current lap.
      style.setProperty('--cam', `${(camX - this.loopShift) * this.scale}px`);
      style.setProperty('--gy', `${groundY * this.scale}px`);
      style.setProperty('--hero', `${loopScreenX(Math.round(this.hero.x), camX, W) * this.scale}px`);
      style.setProperty('--npc', `${loopScreenX(npcX, camX, W) * this.scale}px`);
      style.setProperty('--npc-top', `${this.npcTop * this.scale}px`);
      style.setProperty('--cat', `${loopScreenX(catX, camX, W) * this.scale}px`);
    }
  }

  private haze(ctx: CanvasRenderingContext2D, color: RGB, alpha: number): void {
    if (alpha <= 0.001) return;
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = Math.min(0.9, alpha);
    ctx.fillStyle = css(color);
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  private drawClouds(ctx: CanvasRenderingContext2D, m: Mood, camX: number, groundY: number): void {
    const key = css(m.cloudTint);
    const shapes = this.sprites.get(ART.sky.cloud, this.season).frames;
    if (key !== this.cloudKey || shapes !== this.cloudSource) {
      this.cloudKey = key;
      this.cloudSource = shapes;
      shapes.forEach((shape, i) => {
        const c = this.cloudTinted[i] ?? canvas2d(shape.width, shape.height)[0];
        const g = c.getContext('2d')!;
        g.globalCompositeOperation = 'copy';
        g.drawImage(shape, 0, 0);
        g.globalCompositeOperation = 'multiply';
        g.fillStyle = key;
        g.fillRect(0, 0, c.width, c.height);
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(shape, 0, 0);
        g.globalCompositeOperation = 'source-over';
        this.cloudTinted[i] = c;
      });
    }
    const count = Math.round(2 + m.cloudCover * 7);
    const span = this.W + 200;
    const drift = this.time * (3 + Math.abs(m.wind) * 14);
    for (let i = 0; i < count; i++) {
      const slot = this.cloudSlots[i];
      const cloud = this.cloudTinted[slot.shape % this.cloudTinted.length];
      const x = ((((slot.x + drift * slot.speed - camX * 0.04) % span) + span) % span) - 100;
      const y = Math.round(4 + slot.y * groundY * 0.42);
      ctx.globalAlpha = Math.min(1, 0.55 + m.cloudCover * 0.5);
      ctx.drawImage(cloud, Math.round(x), y);
    }
    // Overcast: a heavy ceiling of cloud across the top of the sky, two rows deep
    if (m.cloudCover > 0.75) {
      const ceiling = this.cloudTinted[0];
      for (const [row, alpha] of [[-14, 1], [-2, 0.6]] as const) {
        ctx.globalAlpha = Math.min(1, (m.cloudCover - 0.75) * 4.5) * alpha;
        const shift = row === -2 ? 20 : 0;
        for (let x = -((Math.round(drift * 0.5) % 60) + 60) - shift; x < this.W; x += 40) {
          ctx.drawImage(ceiling, x, row + (x % 3));
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  /** Paints the light map: the ambient colour plus every light source. False when nothing needs grading. */
  private buildLightMap(m: Mood): boolean {
    const flash = this.sky.flashLevel;
    const ambient = flash > 0 ? mix(m.ambient, [255, 255, 255], flash * 0.6) : m.ambient;
    if (ambient[0] > 252 && ambient[1] > 252 && ambient[2] > 252 && this.lights.length === 0) return false;
    const { W, H } = this;
    const l = this.light;
    l.globalCompositeOperation = 'copy';
    l.fillStyle = css(ambient);
    l.fillRect(0, 0, W, H);
    if (m.darkness > 0.05) {
      l.globalCompositeOperation = 'lighter';
      for (const light of this.lights) {
        const power = light.power * m.darkness;
        if (power < 0.02) continue;
        const g = l.createRadialGradient(light.x, light.y, 0, light.x, light.y, light.r);
        g.addColorStop(0, css(light.color, Math.min(1, power)));
        g.addColorStop(0.55, css(light.color, Math.min(1, power) * 0.35));
        g.addColorStop(1, css(light.color, 0));
        l.fillStyle = g;
        l.fillRect(light.x - light.r, light.y - light.r, light.r * 2, light.r * 2);
      }
    }
    return true;
  }

  /** The snow pixels of a mountain tile (its brightest, near-white tone), as a white mask. */
  private snowMask(tile: HTMLCanvasElement): HTMLCanvasElement {
    const cached = this.snowMasks.get(tile);
    if (cached) return cached;
    const [c, g] = canvas2d(tile.width, tile.height);
    g.drawImage(tile, 0, 0);
    const img = g.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const snow = d[i + 3] > 0 && Math.min(d[i], d[i + 1], d[i + 2]) > 210;
      d[i] = d[i + 1] = d[i + 2] = 255;
      d[i + 3] = snow ? 255 : 0;
    }
    g.putImageData(img, 0, 0);
    this.snowMasks.set(tile, c);
    return c;
  }

  /** Removes from the snow lift whatever this layer covers, so only the uncovered snow is lifted. */
  private cutSnowLift(layer: CanvasRenderingContext2D): void {
    this.snowLift.globalCompositeOperation = 'destination-out';
    this.snowLift.drawImage(layer.canvas, 0, 0);
    this.snowLift.globalCompositeOperation = 'source-over';
  }

  /** Paints the visible mountain snow into the light map in a pale tint (rosy at dusk, lavender at night). */
  private liftSnowInLightMap(m: Mood): void {
    const lift = this.snowLift;
    lift.globalCompositeOperation = 'source-in';
    lift.fillStyle = css(mix(m.ambient, [255, 236, 240], 0.7));
    lift.fillRect(0, 0, this.W, this.H);
    lift.globalCompositeOperation = 'source-over';
    this.light.globalCompositeOperation = 'lighten';
    this.light.drawImage(lift.canvas, 0, 0);
    this.light.globalCompositeOperation = 'source-over';
  }

  /** Multiplies a layer by the light map, keeping the layer's own transparency. */
  private applyLightMap(layer: CanvasRenderingContext2D): void {
    const mask = this.mask;
    mask.globalCompositeOperation = 'copy';
    mask.drawImage(layer.canvas, 0, 0);
    layer.globalCompositeOperation = 'multiply';
    layer.drawImage(this.light.canvas, 0, 0);
    layer.globalCompositeOperation = 'destination-in';
    layer.drawImage(mask.canvas, 0, 0);
    layer.globalCompositeOperation = 'source-over';
  }

  /** Draws the glows registered between `from` and `to` (the ones that belong to one layer). */
  private drawGlows(ctx: CanvasRenderingContext2D, m: Mood, from: number, to: number): void {
    if (m.darkness < 0.05) return;
    for (let i = from; i < to; i++) {
      const g = this.glows[i];
      ctx.globalAlpha = Math.min(1, m.darkness * 1.3 * g.power);
      blit(ctx, this.cutGlow(i, g), g.x, g.y, g.w, false);
    }
    ctx.globalAlpha = 1;
  }

  /**
   * A lit window with something drawn in front of it (the quest board before the guild) shines on
   * the back of that thing, not on its face: its light is cut to a fraction, so the board isn't lit up.
   */
  private dimHiddenLights(): void {
    for (const light of this.lights) {
      if (light.from === undefined) continue;
      const source = this.occluders[light.from - 1];
      const lx = Math.round(light.x);
      const ly = Math.round(light.y);
      for (let i = light.from; i < this.occluders.length; i++) {
        const o = this.occluders[i];
        if (o.ctx !== source?.ctx || lx < o.x || lx >= o.x + o.w || ly < o.y || ly >= o.y + o.h) continue;
        const px = o.flip ? o.x + o.w - 1 - lx : lx - o.x;
        if (o.img.opaque(px, ly - o.y)) {
          light.power *= 0.25;
          break;
        }
      }
    }
  }

  /** The glow with whatever was drawn after it on its layer, in front of it, cut out (already mirrored). */
  private cutGlow(i: number, g: GlowDraw): HTMLCanvasElement {
    const layer = this.glowLayers[i];
    const h = g.canvas.height;
    const over = this.occluders.filter(
      (o) => o.after > i && o.ctx === layer && o.x < g.x + g.w && o.x + o.w > g.x && o.y < g.y + h && o.y + o.h > g.y
    );
    const [c, cut] = this.glowCut;
    if (c.width !== g.w || c.height !== h) {
      c.width = g.w;
      c.height = h;
      cut.imageSmoothingEnabled = false;
    } else cut.clearRect(0, 0, g.w, h);
    blit(cut, g.canvas, 0, 0, g.w, g.flip);
    if (over.length) {
      cut.globalCompositeOperation = 'destination-out';
      for (const o of over) blit(cut, o.canvas, o.x - g.x, o.y - g.y, o.w, o.flip);
      cut.globalCompositeOperation = 'source-over';
    }
    return c;
  }

  /**
   * Pools of light on the ground under lamps, lit windows, lanterns and the campfire: flat
   * ellipses in three dithered rings, brighter toward the middle (the porch light in a storm is the
   * model). Only lights that hang low enough to reach the ground cast one.
   */
  private drawGroundPools(ctx: CanvasRenderingContext2D, m: Mood, groundY: number): void {
    if (m.darkness < 0.25) return;
    ctx.globalCompositeOperation = 'lighter';
    for (const light of this.lights) {
      const height = groundY - light.y;
      if (height < -4 || height > 64) continue;
      const power = light.power * m.darkness * (1 - Math.max(0, height) / 140);
      if (power < 0.05) continue;
      const rx = Math.round(light.r * 0.62);
      ctx.fillStyle = css(light.color);
      for (let ring = 0; ring < 3; ring++) {
        const outer = (3 - ring) / 3;
        const inner = (2 - ring) / 3;
        ctx.globalAlpha = Math.min(0.5, power * (0.14 + ring * 0.1));
        for (let dy = -1; dy <= 4; dy++) {
          const ny = (dy - 1.5) / 3.2;
          for (let dx = -rx; dx <= rx; dx++) {
            const d = Math.hypot(dx / rx, ny);
            if (d > outer || d <= inner) continue;
            const x = Math.round(light.x) + dx;
            const y = groundY + dy;
            // The outer ring is dithered so the pool fades in steps instead of a hard edge.
            if (ring === 0 && bayer(x, y) > 0.5) continue;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /** A 1 px warm rim on the side of each character (and the cat) that faces the campfire, close by. */
  private drawFireRim(ctx: CanvasRenderingContext2D, m: Mood): void {
    if (m.darkness < 0.25 || Number.isNaN(this.fireX)) return;
    const reach = 40;
    const fx = Math.round(this.fireX);
    const rim = this.mask;
    const src = this.actors.canvas;
    rim.globalCompositeOperation = 'copy';
    rim.drawImage(src, 0, 0);
    rim.globalCompositeOperation = 'source-over';
    // Left of the fire the lit edge faces right, and the other way round: keep the pixels whose
    // neighbour toward the fire is empty.
    rim.save();
    rim.beginPath();
    rim.rect(fx - reach, 0, reach, this.H);
    rim.clip();
    rim.globalCompositeOperation = 'destination-out';
    rim.drawImage(src, -1, 0);
    rim.restore();
    rim.save();
    rim.beginPath();
    rim.rect(fx, 0, reach, this.H);
    rim.clip();
    rim.globalCompositeOperation = 'destination-out';
    rim.drawImage(src, 1, 0);
    rim.restore();
    rim.globalCompositeOperation = 'destination-in';
    rim.fillStyle = '#000';
    rim.fillRect(fx - reach, 0, reach * 2, this.H);
    rim.globalCompositeOperation = 'source-in';
    rim.fillStyle = '#ffb25a';
    rim.fillRect(0, 0, this.W, this.H);
    rim.globalCompositeOperation = 'source-over';
    const flicker = 0.85 + Math.sin(this.time * 13) * 0.08;
    ctx.globalAlpha = Math.min(1, m.darkness * 0.9 * flicker);
    ctx.drawImage(rim.canvas, 0, 0);
    ctx.globalAlpha = 1;
  }

  /** Soft additive bloom around each light, over every layer. */
  private drawBloom(ctx: CanvasRenderingContext2D, m: Mood): void {
    if (m.darkness < 0.05) return;
    ctx.globalCompositeOperation = 'lighter';
    for (const light of this.lights) {
      const power = light.power * m.darkness * 0.22;
      if (power < 0.02) continue;
      const r = light.r * 0.45;
      const grad = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, r);
      grad.addColorStop(0, css(light.color, power));
      grad.addColorStop(1, css(light.color, 0));
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.fillRect(light.x - r, light.y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  // ─────────────────────────── Drawing helpers ───────────────────────────

  /**
   * Draws a sprite with its anchor at world (x, y) — y relative to the ground line. Registers
   * glows and hit boxes. Returns the screen-space box.
   */
  private sprite(
    ctx: CanvasRenderingContext2D,
    id: string,
    frame: number,
    x: number,
    y: number,
    camX: number,
    groundY: number,
    opts: SpriteOptions = {}
  ): SpriteBox {
    const s = this.sprites.get(id, this.season);
    const f = ((frame % s.frames.length) + s.frames.length) % s.frames.length;
    const flip = !!opts.flip;
    const sx = Math.round(loopScreenX(x, camX, this.W, opts.parallax)) - (flip ? s.w - s.ax : s.ax);
    const sy = Math.round(groundY + y) - s.ay;
    if (sx > this.W || sx + s.w < 0) return { x: sx, y: sy, w: s.w, h: s.h, s };
    if (opts.outline) {
      let o = this.outlines.get(s.frames[f]);
      if (!o) {
        o = outline(s.images[f], OUTLINE_COLOR).toCanvas();
        this.outlines.set(s.frames[f], o);
      }
      if (opts.sway) swayBlit(ctx, o, sx - 1, sy - 1, s.w + 2, s.h + 2, flip, opts.sway);
      else blit(ctx, o, sx - 1, sy - 1, s.w + 2, flip);
    }
    if (opts.sway) swayBlit(ctx, s.frames[f], sx, sy, s.w, s.h, flip, opts.sway);
    else blit(ctx, s.frames[f], sx, sy, s.w, flip);
    this.occluders.push({ ctx, canvas: s.frames[f], img: s.images[f], x: sx, y: sy, w: s.w, h: s.h, flip, after: this.glows.length });
    const glow = s.glow[f];
    if (glow) {
      this.glows.push({ canvas: glow, x: sx, y: sy, w: s.w, flip, power: opts.glow ?? 1 });
      this.glowLayers[this.glows.length - 1] = ctx;
    }
    if (opts.hit) this.hits.push({ ...opts.hit, x: sx, y: sy, w: s.w, h: s.h, img: s.images[f], flip });
    return { x: sx, y: sy, w: s.w, h: s.h, s };
  }

  /**
   * Draws the ground's grass lip and its soil again between x0 and x1, down to `bottom` (the foot of
   * what stands there), so the thing seems to stand in the ground and none of its base shows below.
   */
  private groundOver(ctx: CanvasRenderingContext2D, x0: number, x1: number, bottom: number, camX: number, groundY: number): void {
    const ground = this.sprites.get(ART.sky.ground, this.season).frames[0];
    const gw = ground.width;
    const top = groundY - GROUND_LIP;
    const rows = Math.max(GROUND_LIP + IN_GROUND_SOIL, bottom - top);
    const start = ((((GROUND_X0 - camX) % gw) + gw) % gw) - gw;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, top, x1 - x0, rows);
    ctx.clip();
    for (let x = start; x < this.W; x += gw) if (x + gw > x0 && x < x1) ctx.drawImage(ground, 0, 0, gw, rows, x, top, gw, rows);
    // In winter the snow lies on that grass too.
    const snow = this.snowStrip;
    if (snow) {
      const sw = snow.canvas.width;
      const sx = ((((snow.x0 - camX) % sw) + sw) % sw) - sw;
      for (let x = sx; x < this.W; x += sw) if (x + sw > x0 && x < x1) ctx.drawImage(snow.canvas, x, top);
    }
    ctx.restore();
  }

  private drawScenery(ctx: CanvasRenderingContext2D, plane: SceneryItem['plane'], camX: number, groundY: number): void {
    // The foreground tufts move with the ground (no parallax): they sit still in front of the characters.
    // The middle row of trees sits further back (proportion critique: parallax about 0.8).
    const parallax = plane === 'back' ? 0.8 : 1;
    this.scenery.forEach((item, index) => {
      if (item.plane !== plane) return;
      if (item.seasons && !item.seasons.includes(this.season)) return;
      if (item.lang && item.lang !== this.lang) return;
      if (item.sprite === ART.props.flowers && this.season === 'winter') return;
      const shake = this.shakes.get(index) ?? 0;
      const wobble = shake > 0 ? Math.round(Math.sin(shake * 40) * Math.min(1, shake * 3)) : 0;
      const frame = item.sprite === ART.props.fountain && !this.reduced ? Math.floor(this.time * 6) : 0;
      const box = this.sprite(ctx, item.sprite, frame, item.x + wobble, item.dy ?? 0, camX, groundY, {
        flip: item.flip,
        sway: SWAYS.has(item.sprite) ? this.swayAt(item.x) : 0,
        parallax,
        hit: item.shake && plane === 'main' ? { kind: 'tree', index } : undefined,
        outline: this.hoverHit?.kind === 'tree' && this.hoverHit.index === index
      });
      if (item.inGround) this.groundOver(ctx, box.x, box.x + box.w, box.y + box.h, camX, groundY);
      if (LIT_SPRITES.has(item.sprite)) this.lanternLights(box, frame, item.flip, item.sprite === ART.props.guild);
      if (item.sprite === ART.props.lamp && box.x < this.W && box.x + box.w > 0) {
        this.lights.push({ x: box.x + 5, y: box.y + 7, r: 46, color: LAMP_LIGHT, power: this.mood.darkness > 0.25 ? 0.85 : 0 });
      }
    });
  }

  /** How much snow the ground holds in this weather: deep in a snowfall, a little in any winter. */
  private snowTarget(): number {
    if (this.mood.snow > 0.3) return Math.min(1, 0.55 + this.mood.snow * 0.3);
    return this.season === 'winter' ? 0.35 : 0;
  }

  /** Snow settles slowly while it falls and melts away (faster) when the season changes. */
  private updateSnow(dt: number): void {
    const target = this.snowTarget();
    const rate = target > this.snowCover ? dt / 40 : dt / 6;
    this.snowCover += Math.sign(target - this.snowCover) * Math.min(Math.abs(target - this.snowCover), rate);
    const level = Math.round(this.snowCover * 20);
    if (level !== this.snowLevel) {
      this.snowLevel = level;
      this.snowStrip = level > 0 ? buildSnowCover(level / 20) : null;
    }
    // Falling snow fills the footprints back in.
    const fill = 1 + this.mood.snow * 2;
    for (let i = this.footprints.length - 1; i >= 0; i--) {
      this.footprints[i].age += dt * fill;
      if (this.footprints[i].age > 30) this.footprints.splice(i, 1);
    }
  }

  /** The footstep for the ground under the hero: planks on the bridge, a crunch in the snow, soft grass. */
  private stepSfx(): Sfx {
    const x = this.hero.x;
    if (x >= RIVER.x0 - 8 && x <= RIVER.x1 + 8) return 'step-wood';
    return this.snowCover > 0.3 ? 'step-snow' : 'step';
  }

  /** A footprint in the snow, where the hero just stepped. */
  private footprint(): void {
    if (this.snowCover < 0.3 || !this.hero.onGround) return;
    const x = this.hero.x;
    if (x >= RIVER.x0 - 6 && x <= RIVER.x1 + 6) return;
    this.footSide = -this.footSide;
    this.footprints.push({ x: Math.round(x), age: 0, side: this.footSide });
    if (this.footprints.length > 80) this.footprints.shift();
  }

  private drawSnowCover(ctx: CanvasRenderingContext2D, camX: number, groundY: number): void {
    const strip = this.snowStrip;
    if (strip) {
      const sw = strip.canvas.width;
      const sx = ((((strip.x0 - camX) % sw) + sw) % sw) - sw;
      for (let x = sx; x < this.W; x += sw) ctx.drawImage(strip.canvas, x, groundY - GROUND_LIP);
    }
    if (!this.footprints.length) return;
    ctx.fillStyle = '#9fb0c8';
    for (const f of this.footprints) {
      ctx.globalAlpha = Math.max(0, 0.8 - f.age / 30);
      const x = Math.round(loopScreenX(f.x, camX, this.W)) + (f.side > 0 ? 1 : -2);
      ctx.fillRect(x, groundY, 2, 1);
    }
    ctx.globalAlpha = 1;
  }

  /** The wind of this frame: the weather's, stronger during a gust. */
  private get windNow(): number {
    return this.mood.wind * (1 + this.gust * 0.9);
  }

  /** How far the top of a tree at map x bends now: it leans with the wind and rocks around that. */
  private swayAt(x: number): number {
    if (this.reduced) return 0;
    const wind = this.windNow;
    const rock = (0.45 + wind * 1.3) * Math.sin(this.time * (1.1 + wind) + x * 0.07);
    return wind * 1.4 + rock;
  }

  /** Gusts come every few seconds when there is wind: everything bends more and a leaf flies past. */
  private updateGusts(dt: number): void {
    if (this.gustLength > 0) {
      this.gustAge += dt;
      this.gust = Math.max(0, Math.sin((this.gustAge / this.gustLength) * Math.PI));
      if (this.gustAge >= this.gustLength) {
        this.gust = 0;
        this.gustLength = 0;
      }
    } else if (this.mood.wind > 0.15 && !this.reduced) {
      this.nextGust -= dt;
      if (this.nextGust <= 0) {
        this.nextGust = (6 + Math.random() * 10) / Math.max(0.5, this.mood.wind);
        this.gustAge = 0;
        this.gustLength = 2.5 + Math.random() * 2.5;
        this.gustDebris();
      }
    }
    Object.assign(this.windMood, this.mood);
    this.windMood.wind = this.windNow;
  }

  /** A few leaves (or a puff of snow) blown across the screen at the start of a gust. */
  private gustDebris(): void {
    const tokens = SEASON_TOKENS[this.season];
    const winter = this.season === 'winter';
    const palette = winter ? [tokens.snow1, tokens.snow0] : this.season === 'spring' ? [tokens.leafB2, tokens.flowerC] : [tokens.leaf1, tokens.leaf2, tokens.leafC2];
    for (let i = 0; i < (winter ? 10 : 4); i++) {
      this.particles.emit({
        x: this.camX - 10 - Math.random() * 30,
        y: -10 - Math.random() * (this.groundY * 0.5),
        vx: 70 + Math.random() * 50,
        vy: -4 + Math.random() * 10,
        life: 6,
        color: palette[i % palette.length],
        sway: 10,
        shape: winter ? 'dot' : 'leaf'
      });
    }
  }

  private drawLandmarks(ctx: CanvasRenderingContext2D, camX: number, groundY: number): void {
    for (const id of LOCATION_ORDER) {
      const loc = LOCATIONS[id];
      let frame = 0;
      if (id === 'cv') {
        const marker = this.drawDigSpot(ctx, camX, groundY);
        if (!this.visited.has(id)) this.marker(ctx, loc.x, marker, camX, groundY);
        continue;
      }
      if (id === 'contact') frame = this.mailFlag > 0 ? 1 : 0;
      if (id === 'about') frame = this.doorOpen > 0 ? 1 : 0;
      if (id === 'fishing') frame = this.fishing ? 1 : 0;
      const box = this.sprite(ctx, loc.sprite, frame, loc.x, loc.dy ?? 0, camX, groundY, {
        hit: { kind: 'location', id },
        outline: this.hoverId === id
      });
      if (loc.inGround) this.groundOver(ctx, box.x, box.x + box.w, box.y + box.h, camX, groundY);
      const cx = box.x + box.w / 2;
      if (LIT_SPRITES.has(loc.sprite)) this.lanternLights(box, frame);
      if (id === 'home') {
        const flicker = 0.85 + Math.sin(this.time * 13) * 0.08 + Math.sin(this.time * 7.3) * 0.07;
        this.lights.push({ x: cx, y: box.y + 2, r: 78, color: CAMPFIRE_LIGHT, power: flicker });
        this.fireX = cx;
      }
      if (id === 'about') {
        this.lights.push({ x: box.x + 21, y: box.y + 48, r: 28, color: WINDOW_LIGHT, power: 0.6 });
        this.lights.push({ x: box.x + 62, y: box.y + 50, r: 26, color: WINDOW_LIGHT, power: 0.6 });
        this.lights.push({ x: box.x + 58, y: box.y + 24, r: 18, color: WINDOW_LIGHT, power: 0.45 });
      }
      // Quest marker over places not visited yet this session
      if (!this.visited.has(id) && id !== 'home') this.marker(ctx, loc.x, box.h - (loc.sprite === ART.places.fishing ? 21 : 0), camX, groundY);
    }
  }

  /** The "!" over a place not visited yet, `height` px above the ground. */
  private marker(ctx: CanvasRenderingContext2D, x: number, height: number, camX: number, groundY: number): void {
    const bob = Math.round(Math.sin(this.time * 3 + x) * 1.5);
    this.sprite(ctx, ART.props.marker, 0, x, -height - 6 + bob, camX, groundY, { glow: 1.2 });
  }

  /**
   * The buried chest (CV): a mound with the shovel until the hero digs, then the hole with the chest
   * in it (the hole's near wall drawn over the chest). Returns the height for the quest marker.
   * Once dug, only the hole's back goes here: the chest and the near wall go in front of the actors
   * (`drawDugChest`), so a hero standing on the spot is behind the hole instead of floating over it.
   */
  private drawDigSpot(ctx: CanvasRenderingContext2D, camX: number, groundY: number): number {
    const loc = LOCATIONS.cv;
    if (!this.chestDug) {
      const box = this.sprite(ctx, ART.props.digSpot, 0, loc.x, 0, camX, groundY, {
        hit: { kind: 'location', id: 'cv' },
        outline: this.hoverId === 'cv'
      });
      return box.h - (box.s.h - box.s.ay);
    }
    this.sprite(ctx, ART.props.digSpot, 1, loc.x, 0, camX, groundY);
    return this.sprites.get(loc.sprite, this.season).h - CHEST_SINK;
  }

  /** The dug-up chest and the hole's near wall, drawn in front of the hero and the NPCs. */
  private drawDugChest(ctx: CanvasRenderingContext2D, camX: number, groundY: number): void {
    if (!this.chestDug) return;
    const loc = LOCATIONS.cv;
    const hole = this.sprites.get(ART.props.digSpot, this.season);
    const chest = this.sprites.get(loc.sprite, this.season);
    const chestX = loc.x - hole.ax + 2 + chest.ax;
    this.sprite(ctx, loc.sprite, this.chestOpen ? 1 : 0, chestX, CHEST_SINK, camX, groundY, {
      hit: { kind: 'location', id: 'cv' },
      outline: this.hoverId === 'cv'
    });
    this.sprite(ctx, ART.props.digSpot, 2, loc.x, 0, camX, groundY);
  }

  /**
   * Lights at the glowing pixels (lanterns, lit windows) of a lit sprite, at night. `small`: lights
   * that stay at the windows (the guild's pale facade, lit by every window, glowed like a floodlit wall).
   */
  private lanternLights(box: SpriteBox, frame: number, flip = false, small = false): void {
    if (this.mood.darkness < 0.25 || box.x > this.W || box.x + box.w < 0) return;
    const s = box.s;
    const f = ((frame % s.frames.length) + s.frames.length) % s.frames.length;
    let spots = this.lightSpots.get(s.frames[f]);
    if (!spots) {
      // Group the glow pixels in 10 px cells; each cell with glow is one light.
      const img = s.images[f];
      const cells = new Map<string, { x: number; y: number; n: number }>();
      for (let y = 0; y < img.h; y++) {
        for (let x = 0; x < img.w; x++) {
          if (!img.isGlow(x, y)) continue;
          const key = `${Math.floor(x / 10)},${Math.floor(y / 10)}`;
          const c = cells.get(key) ?? { x: 0, y: 0, n: 0 };
          c.x += x;
          c.y += y;
          c.n++;
          cells.set(key, c);
        }
      }
      spots = [...cells.values()].filter((c) => c.n >= 2).map((c) => ({ x: c.x / c.n, y: c.y / c.n }));
      this.lightSpots.set(s.frames[f], spots);
    }
    for (const spot of spots) {
      // A mirrored sprite has its lights on the other side.
      const x = flip ? box.x + box.w - 1 - spot.x : box.x + spot.x;
      this.lights.push({ x, y: box.y + spot.y, r: small ? 16 : 30, color: LANTERN_LIGHT, power: small ? 0.45 : 0.7, from: this.occluders.length });
    }
  }

  /** The guard, the vendor (behind his stall's counter) and the tired dev, standing at their posts. */
  private drawVillagers(ctx: CanvasRenderingContext2D, camX: number, groundY: number): void {
    const rain = this.mood.rain > 0.3;
    VILLAGERS.forEach((v, i) => {
      const flip = !!v.flip;
      // In the rain the dev holds the hero's umbrella (his own frame); the vendor has his awning and
      // the guard holds his spear.
      const sprite = rain && v.id === 'dev' ? ART.characters.devRain : v.sprite;
      const box = this.sprite(ctx, sprite, this.villagerFrame(i), v.x, 0, camX, groundY, { flip, hit: { kind: 'villager', villager: v.id } });
      if (v.id === 'vendor') this.sprite(ctx, ART.props.stall, 1, STALL_X, 0, camX, groundY);
      // At night a soft light keeps each villager readable: the vendor's face in his stall lantern's
      // warmth, the others in moonlight.
      if (box.x < this.W && box.x + box.w > 0) {
        const vendor = v.id === 'vendor';
        this.lights.push({ x: box.x + box.w / 2, y: box.y + 10, r: 20, color: vendor ? LANTERN_LIGHT : MOON_LIGHT, power: vendor ? 0.6 : 0.5 });
      }
    });
  }

  /**
   * Idle cycle of a villager: breathing in and out (frames 0 and 1, about a second each) with a
   * quick blink (frame 2) every few seconds. Each one runs on its own phase so they never move in
   * step; with reduced motion they stand still.
   */
  private villagerFrame(i: number): number {
    if (this.reduced) return 0;
    const t = this.time + i * 1.37;
    const breath = Math.floor(t / 1.1) % 2;
    const blinking = (t + i * 0.9) % (2.9 + i * 0.4) < 0.14;
    return blinking ? 2 + breath : breath;
  }

  /**
   * Seen through the open gap under the bridge: the nearer backdrop layers again, lower, so the far
   * bank's trees fill it down to the river.
   */
  private underBridge(ctx: CanvasRenderingContext2D, tile: HTMLCanvasElement, offset: number, y: number, camX: number, groundY: number, parallax: number): void {
    if (parallax < 0.25) return;
    const x0 = Math.round(loopScreenX(RIVER.x0, camX, this.W)) + 2;
    const width = RIVER.x1 - RIVER.x0 - 3;
    if (x0 > this.W || x0 + width < 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, groundY, width, GROUND_DEPTH - RIVER_ROWS);
    ctx.clip();
    const drop = GROUND_DEPTH - RIVER_ROWS + 2;
    for (let x = -offset; x < this.W; x += tile.width) ctx.drawImage(tile, x, y + drop);
    ctx.restore();
  }

  /** The river under the bridge flows: light streaks drift downstream (frozen in winter). */
  private drawRiver(ctx: CanvasRenderingContext2D, camX: number, groundY: number): void {
    if (this.mood.frozen > 0.5) return;
    const x0 = Math.round(loopScreenX(RIVER.x0, camX, this.W));
    const width = RIVER.x1 - RIVER.x0 - 4;
    if (x0 > this.W || x0 + width < 0) return;
    const top = groundY + GROUND_DEPTH - RIVER_ROWS + 1;
    const depth = RIVER_ROWS - 1;
    ctx.fillStyle = '#d6ecf8';
    for (let i = 0; i < 8; i++) {
      const speed = 10 + (i % 4) * 4;
      const x = x0 + 2 + ((i * 37 + this.time * speed) % width);
      const y = top + ((i * 5) % depth);
      ctx.globalAlpha = 0.2 + (i % 3) * 0.08;
      ctx.fillRect(Math.round(x), y, i % 2 ? 3 : 2, 1);
    }
    ctx.globalAlpha = 1;
  }

  /** A villager within reach of the hero. */
  private thingNear(): Thing | null {
    const x = this.hero.x;
    const v = VILLAGERS.find((v) => Math.abs(x - v.x) < THING_REACH);
    return v ? v.id : null;
  }

  /** Now and then a villager near the hero mutters one of their lines. */
  private updateVillagers(dt: number): void {
    this.chatter -= dt;
    if (this.chatter > 0) return;
    this.chatter = 6 + Math.random() * 6;
    const near = VILLAGERS.filter((v) => Math.abs(v.x - this.hero.x) < 150);
    if (near.length) this.callbacks.say(near[Math.floor(Math.random() * near.length)].id, -1);
  }

  private startDig(): void {
    this.digging = this.reduced ? 0.01 : DIG_TIME;
  }

  /** Dirt flies while the hero digs; then the chest shows up in the hole. */
  private updateDig(dt: number): void {
    const before = this.digging;
    this.digging = Math.max(0, this.digging - dt);
    const tokens = SEASON_TOKENS[this.season];
    // A shovelful every 0.28 s
    if (Math.floor(before / 0.28) !== Math.floor(this.digging / 0.28)) {
      this.callbacks.sfx('dig');
      for (let i = 0; i < 6; i++) {
        this.particles.emit({
          x: LOCATIONS.cv.x + (Math.random() - 0.5) * 8,
          y: -3,
          vx: 10 + Math.random() * 24,
          vy: -34 - Math.random() * 22,
          gravity: 160,
          life: 0.7,
          color: [tokens.dirt1, tokens.dirt2, tokens.dirt3][i % 3]
        });
      }
    }
    if (this.digging === 0) {
      this.chestDug = true;
      this.callbacks.sfx('chest');
      this.burst(LOCATIONS.cv.x, -6, 14, ['#fff6c8', '#ffd36b', '#8affff'], true);
      this.callbacks.dug();
    }
  }

  /**
   * Draws the player or Matheus (same body) with the weather accessories: beanie and scarf in winter,
   * a lantern at night, an umbrella in the rain. Returns the screen y of the topmost pixel drawn.
   */
  private drawCharacter(ctx: CanvasRenderingContext2D, who: Hero, camX: number, groundY: number): number {
    const flip = who.facing < 0;
    // Fishing takes the hand of the umbrella: it is put away while he holds the rod.
    const rain = this.mood.rain > 0.3 && !(this.fishing && who === this.hero);
    const { sprite, frame, head, hands, holding } = who.frame(rain);
    const rig = who.rig;
    // Where the body will land (as this.sprite places it), so the umbrella can go behind it.
    const body = this.sprites.get(sprite, this.season);
    const left = Math.round(loopScreenX(who.x, camX, this.W)) - (flip ? body.w - body.ax : body.ax);
    const top = Math.round(groundY + Math.round(who.y)) - body.ay;
    // The hands of this very frame (they move with every pose); mirrored, a point at x lands at w - 1 - x.
    const handFront = flip ? left + body.w - 1 - hands.front[0] : left + hands.front[0];
    const handBack = flip ? left + body.w - 1 - hands.back[0] : left + hands.back[0];
    let highest = top + head + 1;
    // Standing or walking in the rain the frames hold the umbrella themselves; in a jump the separate
    // one is held from behind, its handle passing behind the head instead of across the face.
    if (holding) highest = top;
    else if (rain) {
      const umbrella = this.sprites.get(rig.umbrella, this.season);
      const ux = handFront - (flip ? umbrella.w - umbrella.ax : umbrella.ax);
      const uy = top + hands.front[1] - umbrella.ay;
      blit(ctx, umbrella.frames[0], ux, uy, umbrella.w, flip);
      highest = Math.min(highest, uy);
    }
    this.sprite(ctx, sprite, frame, who.x, Math.round(who.y), camX, groundY, { flip });
    if (this.season === 'winter') {
      const winter = this.sprites.get(rig.winter, this.season);
      const wx = flip ? left + body.w - rig.beanie[0] - winter.w : left + rig.beanie[0];
      blit(ctx, winter.frames[0], wx, top + head + rig.beanie[1], winter.w, flip);
      highest = Math.min(highest, top + head + rig.beanie[1]);
    }
    const night = this.mood.darkness > 0.5;
    if (night) {
      const lantern = this.sprites.get(rig.lantern, this.season);
      const f = Math.floor(Math.abs(this.time) * 4) % lantern.frames.length;
      const lx = handBack - lantern.ax;
      const ly = top + hands.back[1] - lantern.ay;
      blit(ctx, lantern.frames[f], lx, ly, lantern.w, false);
      const glow = lantern.glow[f];
      if (glow) this.glows.push({ canvas: glow, x: lx, y: ly, w: lantern.w, flip: false, power: 1 });
      this.lights.push({ x: lx + lantern.ax, y: ly + lantern.h - 2, r: 38, color: [255, 210, 130], power: 0.75 });
    }
    return highest;
  }

  // ───────────────────────────── Effects ─────────────────────────────

  private dust(x: number, count: number): void {
    const tokens = SEASON_TOKENS[this.season];
    for (let i = 0; i < count; i++) {
      this.particles.emit({
        x: x + (Math.random() - 0.5) * 6,
        y: -1,
        vx: (Math.random() - 0.5) * 22,
        vy: -6 - Math.random() * 10,
        gravity: 40,
        life: 0.4,
        color: this.season === 'winter' ? tokens.snow1 : tokens.dirt3
      });
    }
  }

  private burst(x: number, y: number, count: number, colors: readonly string[], glow = false): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 14 + Math.random() * 26;
      this.particles.emit({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 14,
        gravity: 40,
        drag: 1.5,
        life: 0.8 + Math.random() * 0.6,
        color: colors[i % colors.length],
        glow,
        shape: glow ? 'spark' : 'dot'
      });
    }
  }

  private rainSplash(x: number, water: boolean): void {
    if (water) {
      // Rings big enough to read at the lake's scale (4 px ones were lost in the wobble).
      if (this.mood.frozen < 0.5 && this.lake.rippleCount < 70) this.lake.ripple(x, 2 + Math.random() * 30, 7 + Math.random() * 3);
      return;
    }
    this.particles.emit({ x, y: -1, vx: (Math.random() - 0.5) * 16, vy: -14, gravity: 120, life: 0.22, color: '#c8d8f0' });
  }

  private shakeTree(index: number): void {
    const item = this.scenery[index];
    this.shakes.set(index, 0.6);
    const tokens = SEASON_TOKENS[this.season];
    const s = this.sprites.get(item.sprite, this.season);
    const pine = item.sprite.includes('pine');
    const palette =
      this.season === 'winter'
        ? [tokens.snow1, tokens.snow0]
        : this.season === 'spring'
          ? pine ? [tokens.pine2, tokens.pine3] : [tokens.leafB2, tokens.leafB3, tokens.leaf2]
          : this.season === 'autumn'
            ? [tokens.leaf1, tokens.leaf2, tokens.leafB2, tokens.leafC2]
            : pine ? [tokens.pine2, tokens.pine3] : [tokens.leaf2, tokens.leaf3];
    for (let i = 0; i < 12; i++) {
      this.particles.emit({
        x: item.x + (Math.random() - 0.5) * s.w * 0.8,
        y: -s.h * (0.45 + Math.random() * 0.45),
        vx: (Math.random() - 0.5) * 10,
        vy: 6 + Math.random() * 10,
        life: 3 + Math.random() * 2,
        color: palette[i % palette.length],
        sway: 8,
        shape: this.season === 'winter' ? 'dot' : 'leaf'
      });
    }
    this.callbacks.sfx('step');
  }

  // ───────────────────────────── Fishing ─────────────────────────────

  /** Takes the rod on the bridge (walking there first if the hero is elsewhere). */
  fish(): void {
    if (this.fishing) return;
    const stand = LOCATIONS.fishing.standX;
    this.exitPlace();
    if (Math.abs(this.hero.x - stand) >= 1) {
      if (this.reduced) this.hero.teleport(stand, 1);
      else {
        this.hero.travelTo(stand, clamp(Math.abs(stand - this.hero.x) / 1.1, 70, 600), 1);
        this.fishOnArrival = true;
        return;
      }
    }
    this.hero.teleport(stand, 1);
    this.fishing = new FishingGame(stand, {
      atmosphere: () => this.atmosphere,
      sfx: (sfx) => this.callbacks.sfx(sfx),
      changed: (state) => this.callbacks.fishing(state),
      landed: (id) => this.callbacks.landed(id),
      toggleReel: () => this.callbacks.toggleReel()
    });
  }

  /** Puts the rod back (walking away, leaving, opening a page). */
  stopFishing(): void {
    if (!this.fishing) return;
    this.fishing = null;
    this.quietUntil = performance.now() + QUIET_TIME;
    this.callbacks.fishing(null);
  }

  private fishingView(camX: number, groundY: number) {
    return {
      sx: (x: number) => loopScreenX(x, camX, this.W),
      groundY,
      time: this.time,
      frozen: this.mood.frozen > 0.5,
      reduced: this.reduced,
      drawSprite: (ctx: CanvasRenderingContext2D, id: string, x: number, y: number) => {
        this.sprite(ctx, id, 0, x, y, camX, groundY);
      }
    };
  }

  // ───────────────────────────── Input ─────────────────────────────

  private interact(): void {
    const id = this.nearbyId;
    if (id) this.callbacks.navigate(id);
    else if (this.nearbyThingId) this.useThing(this.nearbyThingId);
  }

  /** E by a villager hears their next line. */
  useThing(thing: Thing): void {
    const v = VILLAGERS.find((v) => v.id === thing);
    if (!v) return;
    this.hero.facing = v.x < this.hero.x ? -1 : 1;
    this.chatter = Math.max(this.chatter, 6);
    this.callbacks.say(v.id, 0);
  }

  private toWorld(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) / this.scale, y: (e.clientY - rect.top) / this.scale };
  }

  private hitTest(x: number, y: number): Hit | null {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i];
      if (x < h.x || y < h.y || x >= h.x + h.w || y >= h.y + h.h) continue;
      const lx = Math.floor(x - h.x);
      const ly = Math.floor(y - h.y);
      const px = h.flip ? h.w - 1 - lx : lx;
      // Be generous: accept a pixel or any of its neighbours.
      if (h.img.opaque(px, ly) || h.img.opaque(px + 1, ly) || h.img.opaque(px - 1, ly) || h.img.opaque(px, ly + 1)) return h;
    }
    return null;
  }

  private setHover(hit: Hit | null): void {
    this.hoverHit = hit;
    const cat = hit?.kind === 'cat';
    if (cat !== this.catHovered) {
      this.catHovered = cat;
      this.callbacks.hoverCat(cat);
    }
    const id = hit?.kind === 'location' ? (hit.id ?? null) : null;
    if (id !== this.hoverId) {
      this.hoverId = id;
      this.callbacks.hover(id);
      if (id) this.callbacks.sfx('hover');
    }
    this.canvas.style.cursor = hit ? 'pointer' : 'default';
  }

  private onTap(e: PointerEvent): void {
    if (performance.now() < this.quietUntil) return;
    const { x, y } = this.toWorld(e);
    const camX = Math.round(this.camX);
    const groundY = Math.round(this.groundY);
    const waterTop = groundY + GROUND_DEPTH;
    const wx = x + camX;
    const hit = this.hitTest(x, y);

    if (hit) {
      switch (hit.kind) {
        case 'location':
          if (hit.id) this.callbacks.navigate(hit.id);
          return;
        case 'cat':
          this.critters.pet();
          for (let i = 0; i < 3; i++) {
            this.particles.emit({ x: this.critters.catX - 4 + i * 4, y: -12 - i * 3, vy: -12, life: 1.1 + i * 0.2, color: '#ff5a7a', shape: 'heart', sway: 4 });
          }
          this.callbacks.sfx('meow');
          this.callbacks.achievement('cat-friend');
          return;
        case 'tree':
          if (hit.index !== undefined) this.shakeTree(hit.index);
          return;
        case 'sparrow':
          this.critters.scareAll(this.hero.x);
          return;
        case 'villager':
          if (hit.villager) this.callbacks.say(hit.villager, 0);
          return;
      }
    }

    if (y > waterTop) {
      if (this.mood.frozen > 0.5) {
        this.burst(wx, y - groundY, 6, ['#ffffff', '#d6e8f4']);
        this.callbacks.sfx('step');
      } else {
        this.lake.ripple(wx, y - waterTop, 16);
        for (let i = 0; i < 6; i++) {
          this.particles.emit({ x: wx, y: y - groundY, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 20, gravity: 160, life: 0.6, color: '#cfe8f8' });
        }
        this.callbacks.sfx('splash');
      }
      this.callbacks.achievement('splash');
      return;
    }

    if (y < groundY - 46 && this.mood.darkness > 0.55) {
      this.sky.shootingStar(x, y, this.W);
      this.callbacks.sfx('star');
      this.callbacks.achievement('stargazer');
      return;
    }

    // Anywhere else: walk there (in the hero's lap, so a tap past the seam walks across it).
    this.exitPlace(true);
    const target = wx - this.loopShift;
    const distance = Math.abs(target - this.hero.x);
    this.hero.travelTo(target, distance > 90 ? RUN_SPEED : 56);
    this.hero.playerDistance += distance;
  }
}
