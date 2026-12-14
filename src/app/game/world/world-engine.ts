import type { AchievementId } from '../../core/achievements/achievements.service';
import type { Atmosphere, Season } from '../../core/atmosphere/atmosphere.model';
import type { Ambience, Sfx } from '../../core/audio/audio.service';
import type { Lang } from '../../core/i18n/lang';
import { RGB, css, hex, mix, multiply } from '../engine/color';
import type { PixelImage } from '../engine/pixel-image';
import { bayer, clamp, hash2, mulberry32 } from '../engine/random';
import { SEASON_TOKENS } from '../sprites/palettes';
import { outline } from '../sprites/sprite-baker';
import type { SpriteRegistry } from '../sprites/sprite-registry.service';
import type { BakedSprite } from '../sprites/sprite.model';
import { Hero, RUN_SPEED } from './hero';
import { Npc } from './npc';
import {
  HIDDEN_GEM,
  LOCATIONS,
  LOCATION_ORDER,
  LocationId,
  SCENERY,
  SceneryItem,
  LOOP_WIDTH,
  LOOP_X0,
  loopScreenX,
  backForest
} from './layout';
import { Mood, lerpMood, moodFor } from './mood';
import { ParticleSystem, WeatherSystem } from './particles';
import { SkyRenderer } from './sky';
import { BackdropLayer, GROUND_DEPTH, GROUND_LIP, GroundStrip, buildBackdrop, buildClouds, buildGround } from './terrain';
import { ART } from '../sprites/catalog';

export interface EngineCallbacks {
  navigate(id: LocationId): void;
  hover(id: LocationId | null): void;
  nearby(id: LocationId | null): void;
  achievement(id: AchievementId): void;
  sfx(sfx: Sfx): void;
  ambience(ambience: Ambience): void;
  /** The player walked the hero out of a place he was inside (keys, Space or a tap): its window should close. */
  leftPlace(id: LocationId): void;
}

export interface ViewInsets {
  /** CSS pixels covered by UI on the right (desktop side panel). */
  right: number;
  /** CSS pixels covered by UI at the bottom (mobile sheet). */
  bottom: number;
}

type HitKind = 'location' | 'cat' | 'tree' | 'pigeon' | 'sparrow';

interface Hit {
  kind: HitKind;
  id?: LocationId;
  index?: number;
  x: number;
  y: number;
  w: number;
  h: number;
  img: PixelImage;
  flip: boolean;
}

interface Light {
  x: number;
  y: number;
  r: number;
  color: RGB;
  power: number;
}

interface GlowDraw {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  flip: boolean;
  power: number;
}

interface Ripple {
  x: number;
  depth: number;
  r: number;
  max: number;
  life: number;
}

interface Sparrow {
  homeX: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  flying: boolean;
  facing: 1 | -1;
  hop: number;
  away: number;
}

const FLAME = ['#fff6c8', '#ffd36b', '#ff9a3a', '#e0503a', '#8a3a3a'] as const;
const SMOKE = ['#8a8494', '#77727f', '#625e6a', '#4f4b56'] as const;
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
const OUTLINE_COLOR = '#ffd84a';
const CAT_X = 430;
const CAMPFIRE_LIGHT: RGB = [255, 170, 90];
const LAMP_LIGHT: RGB = [255, 214, 140];
const WINDOW_LIGHT: RGB = [255, 196, 110];
/** Seconds up / down must be held before the view pans, so a quick tap only changes the pose. */
const LOOK_DELAY = 0.25;
/** How far the view pans when looking up / down, as a share of the screen height. */
const LOOK_PAN = 0.12;

function canvas2d(w = 1, h = 1): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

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
  private readonly clouds: CanvasRenderingContext2D;
  private readonly dissolve: CanvasRenderingContext2D;
  private readonly dissolveFrom: CanvasRenderingContext2D;
  /** Snapshot of the frame the lake mirrors (copying the canvas onto itself row by row is very slow). */
  private readonly reflection: CanvasRenderingContext2D;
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
  private backdrop: BackdropLayer[] = [];
  private ground!: GroundStrip;
  private readonly cloudShapes = buildClouds();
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
  private ripples: Ripple[] = [];
  private readonly sparrows: Sparrow[] = [612, 628, 646].map((x, i) => ({
    homeX: x, x, y: 0, vx: 0, vy: 0, flying: false, facing: i % 2 ? 1 : -1, hop: Math.random() * 3, away: 0
  }));
  private pigeon = { state: 'perch' as 'perch' | 'fly' | 'away' | 'land', x: 0, y: 0, t: 0 };
  private fish = { active: false, x: 0, t: 0, dir: 1 as 1 | -1, next: 5 };
  private cat = { flick: 0, blink: 0, purr: 0, next: 2 };
  private gem = { found: false, pop: 0 };
  private chestOpen = false;
  private mailFlag = 0;
  private visited = new Set<LocationId>();
  private hoverId: LocationId | null = null;
  private hoverHit: Hit | null = null;
  private nearbyId: LocationId | null = null;
  private auroraTimer = 0;
  private nextBolt = 3;
  private dissolveT = 1;
  private time = 0;
  private ambienceTimer = 0;
  private stepsAwarded = false;
  private cssVars = '';

  // Per-frame scratch
  private hits: Hit[] = [];
  private lights: Light[] = [];
  private glows: GlowDraw[] = [];

  // Loop / input
  private raf = 0;
  private last = 0;
  private running = false;
  private reduced = false;
  private keysOn = true;
  private konami: string[] = [];
  private pointerStart: { x: number; y: number; id: number } | null = null;
  private readonly cleanup: (() => void)[] = [];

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
    this.reflection = canvas2d()[1];
    this.light = canvas2d()[1];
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
      this.cloudSlots.push({ x: random() * 900, y: random(), shape: i % this.cloudShapes.length, speed: 0.6 + random() * 0.8 });
    }

    this.atmosphere = atmosphere;
    this.season = atmosphere.season;
    this.mood = this.moodFrom = this.moodTo = moodFor(atmosphere);
    this.buildSeason();
    this.resize();
    this.camX = this.cameraTarget();
    this.bindInput();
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
    this.cleanup.forEach((fn) => fn());
  }

  setReducedMotion(reduced: boolean): void {
    this.reduced = reduced;
  }

  setLang(lang: Lang): void {
    this.lang = lang;
  }

  setKeyboardEnabled(enabled: boolean): void {
    this.keysOn = enabled;
    if (!enabled) Object.assign(this.hero.input, { left: false, right: false, run: false });
  }

  setInsets(insets: ViewInsets): void {
    this.insets = insets;
  }

  setVisited(visited: ReadonlySet<LocationId>): void {
    this.visited = new Set(visited);
  }

  setChestOpen(open: boolean): void {
    if (open && !this.chestOpen) this.burst(LOCATIONS.cv.x, -14, 18, ['#fff6c8', '#ffd36b', '#8affff'], true);
    this.chestOpen = open;
  }

  /** The pigeon takes off with a letter and the mailbox flag goes up. */
  sendLetter(): void {
    this.mailFlag = 8;
    if (this.pigeon.state === 'perch' || this.pigeon.state === 'land') {
      this.pigeon = { state: 'fly', x: LOCATIONS.contact.x, y: -27, t: 0 };
    }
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
      this.buildSeason();
    }
  }

  /** Walks (or runs, if far) to a landmark. `instant` places the hero there directly. */
  travelTo(id: LocationId | null, instant = false): void {
    if (!id) return;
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

  /** The cabin door swings open with a creak; the cave just echoes a footstep. */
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
    let scale = clamp(Math.round(vh / 270), 2, 6);
    while (scale > 2 && vw / scale < 200) scale--;
    this.scale = scale;
    this.W = Math.ceil(vw / scale);
    this.H = Math.ceil(vh / scale);
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    this.canvas.style.width = `${this.W * scale}px`;
    this.canvas.style.height = `${this.H * scale}px`;
    for (const ctx of [this.world, this.actors, this.mask, this.light, this.clouds, this.dissolve, this.reflection]) {
      ctx.canvas.width = this.W;
      ctx.canvas.height = this.H;
      ctx.imageSmoothingEnabled = false;
    }
    this.ctx.imageSmoothingEnabled = false;
    this.groundY = this.groundTarget();
  }

  // ───────────────────────────── Setup ─────────────────────────────

  private buildSeason(): void {
    const tokens = SEASON_TOKENS[this.season];
    this.backdrop = buildBackdrop(tokens, this.season);
    this.ground = buildGround(tokens, this.season);
  }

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
      this.exitPlace(true);
    }

    // Hero
    this.hero.update(dt, -Infinity, Infinity, {
      step: () => {
        if (this.hero.speed > RUN_SPEED * 0.9) this.dust(this.hero.x - this.hero.facing * 3, 2);
        this.callbacks.sfx('step');
      },
      land: () => {
        this.dust(this.hero.x, 5);
        this.callbacks.sfx('step');
      },
      arrived: () => {
        if (this.goingIn && Math.abs(this.hero.x - LOCATIONS[this.goingIn].x) < 1) this.goIn(this.goingIn);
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

    this.updateCritters(dt);
    this.updateAmbientParticles(dt);
    this.particles.update(dt, this.mood.wind);
    this.weather.update(dt, this.mood, this.W, this.H, this.groundY, Math.round(this.camX), this.reduced, (x, water) =>
      this.rainSplash(x, water)
    );
    this.sky.update(dt);
    for (const r of this.ripples) {
      r.r += dt * 14;
      r.life -= dt * 0.9;
    }
    this.ripples = this.ripples.filter((r) => r.life > 0 && r.r < r.max);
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
        wind: Math.abs(m.wind),
        storm: m.storm > 0.5,
        birds: m.darkness < 0.4 && m.rain === 0 && this.season !== 'winter',
        crickets: m.darkness > 0.5 && m.rain === 0 && this.season !== 'winter',
        fire: clamp(1 - fireDistance / 260),
        season: this.season,
        night: m.darkness > 0.6
      });
    }
  }

  private updateCritters(dt: number): void {
    // Cat
    const cat = this.cat;
    cat.next -= dt;
    cat.flick = Math.max(0, cat.flick - dt);
    cat.blink = Math.max(0, cat.blink - dt);
    cat.purr = Math.max(0, cat.purr - dt);
    if (cat.next <= 0) {
      if (Math.random() < 0.5) cat.flick = 0.35;
      else cat.blink = 0.18;
      cat.next = 1.5 + Math.random() * 4;
    }

    // Sparrows: peck around, flee when the hero comes close, come back later.
    const hidden = this.mood.darkness > 0.6 || this.mood.rain > 0.2;
    for (const s of this.sparrows) {
      if (s.flying) {
        s.vy -= 30 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y < -260) {
          s.flying = false;
          s.away = 8 + Math.random() * 8;
        }
        continue;
      }
      if (s.away > 0) {
        s.away -= dt;
        if (s.away <= 0 && Math.abs(this.hero.x - s.homeX) < 60) s.away = 2;
        if (s.away <= 0) {
          s.x = s.homeX;
          s.y = 0;
        }
        continue;
      }
      if (hidden) continue;
      if (Math.abs(this.hero.x - s.x) < 22 && this.hero.moving) this.scare(s);
      s.hop -= dt;
      if (s.hop <= 0) {
        s.hop = 0.6 + Math.random() * 2.2;
        if (Math.random() < 0.4) s.facing = s.facing === 1 ? -1 : 1;
        s.x = clamp(s.x + s.facing * (2 + Math.random() * 4), s.homeX - 16, s.homeX + 16);
      }
    }

    // Pigeon
    const p = this.pigeon;
    p.t += dt;
    if (p.state === 'fly') {
      p.x += 70 * dt;
      p.y -= (34 + p.t * 20) * dt;
      if (p.y < -this.groundY - 20) this.pigeon = { state: 'away', x: 0, y: 0, t: 0 };
    } else if (p.state === 'away' && p.t > 9) {
      this.pigeon = { state: 'land', x: LOCATIONS.contact.x - 90, y: -120, t: 0 };
    } else if (p.state === 'land') {
      const tx = LOCATIONS.contact.x;
      const ty = -27;
      p.x += (tx - p.x) * Math.min(1, dt * 2.2);
      p.y += (ty - p.y) * Math.min(1, dt * 2.2);
      if (Math.abs(p.x - tx) < 0.6 && Math.abs(p.y - ty) < 0.6) this.pigeon = { state: 'perch', x: tx, y: ty, t: 0 };
    }

    // Fish jumping out of the lake (not in winter: it is frozen)
    const f = this.fish;
    if (f.active) {
      f.t += dt;
      if (f.t >= 0.9) {
        f.active = false;
        this.ripple(f.x + f.dir * 12, 3, 12);
        this.callbacks.sfx('splash');
      }
    } else if (this.mood.frozen < 0.5) {
      f.next -= dt;
      if (f.next <= 0) {
        f.next = 7 + Math.random() * 12;
        f.active = true;
        f.t = 0;
        f.dir = Math.random() < 0.5 ? 1 : -1;
        f.x = this.camX + this.W * (0.2 + Math.random() * 0.5);
        this.ripple(f.x, 3, 10);
      }
    }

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
        x: LOCATIONS.about.x - 25 + (Math.random() - 0.5) * 2,
        y: -70,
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
    // Hidden gem twinkle hint
    if (!this.gem.found && Math.random() < dt * 0.6) {
      this.particles.emit({ x: HIDDEN_GEM.x + (Math.random() - 0.5) * 3, y: HIDDEN_GEM.y - 1, life: 0.5, color: '#bffcff', glow: true, shape: 'spark' });
    }
    if (this.gem.found) this.gem.pop += dt;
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

    // 1. Sky + clouds
    ctx.globalCompositeOperation = 'source-over';
    this.sky.draw(ctx, m, W, waterTop, this.time, camX);
    this.drawClouds(ctx, m, camX, groundY);
    this.sky.drawBolts(ctx);

    // 2. World layers, graded by the same light map. Glows (lit windows, the campfire, lanterns) are
    // emissive, so they are drawn after their own layer and before the next: a character walking past
    // a lit window covers it, and the foreground tufts cover both.
    const w = this.world;
    w.clearRect(0, 0, W, H);
    // Each distant layer is hazed on its own buffer (aerial perspective), then stacked.
    const hazeAmount = 0.5 + m.hazeStrength;
    const layerCtx = this.dissolve;
    for (const layer of this.backdrop) {
      const tile = layer.canvas;
      const offset = ((Math.round(camX * layer.parallax) % tile.width) + tile.width) % tile.width;
      const y = groundY + layer.sink - tile.height;
      layerCtx.clearRect(0, 0, W, H);
      for (let x = -offset; x < W; x += tile.width) layerCtx.drawImage(tile, x, y);
      this.haze(layerCtx, m.haze, layer.haze * hazeAmount);
      w.drawImage(layerCtx.canvas, 0, 0);
    }
    layerCtx.clearRect(0, 0, W, H);
    this.drawScenery(layerCtx, 'back', camX, groundY);
    this.haze(layerCtx, m.haze, 0.07 * hazeAmount);
    w.drawImage(layerCtx.canvas, 0, 0);
    const groundW = this.ground.canvas.width;
    const groundX = ((((this.ground.x0 - camX) % groundW) + groundW) % groundW) - groundW;
    for (let x = groundX; x < W; x += groundW) w.drawImage(this.ground.canvas, x, groundY - GROUND_LIP);
    this.drawGem(w, camX, groundY);
    this.drawLandmarks(w, camX, groundY);
    this.drawScenery(w, 'main', camX, groundY);
    // The campfire's smoke rises behind whoever stands by the fire.
    this.particles.draw(w, camX, groundY, false, true);
    const worldGlows = this.glows.length;
    const actors = this.actors;
    actors.clearRect(0, 0, W, H);
    this.drawCritters(actors, camX, groundY);
    this.npcTop = this.drawCharacter(actors, this.npc.body, camX, groundY);
    if (!this.inside) this.drawCharacter(actors, this.hero, camX, groundY);
    this.particles.draw(actors, camX, groundY, false);
    const actorGlows = this.glows.length;
    const front = this.dissolve;
    front.clearRect(0, 0, W, H);
    this.drawScenery(front, 'front', camX, groundY);
    if (this.buildLightMap(m)) for (const layer of [w, actors, front]) this.applyLightMap(layer);

    // 3. Layers and their emissive glows (lights stay bright in the dark)
    ctx.drawImage(w.canvas, 0, 0);
    this.drawGlows(ctx, m, 0, worldGlows);
    // Flames and sparks are emissive but belong to the campfire: characters pass in front of them.
    this.particles.draw(ctx, camX, groundY, true, true);
    ctx.drawImage(actors.canvas, 0, 0);
    this.drawGlows(ctx, m, worldGlows, actorGlows);
    ctx.drawImage(front.canvas, 0, 0);
    this.drawGlows(ctx, m, actorGlows, this.glows.length);
    this.drawBloom(ctx, m);
    this.particles.draw(ctx, camX, groundY, true);
    this.weather.drawFireflies(ctx, m.fireflies, camX, W, groundY);

    // 4. Lake
    this.drawWater(ctx, m, camX, waterTop);

    // 5. Weather, fog, flashes
    this.weather.drawRain(ctx, m);
    this.weather.drawSnow(ctx);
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
    const vars = `${this.scale}|${camX}|${this.loopShift}|${groundY}|${Math.round(this.hero.x)}|${npcX}|${this.npcTop}`;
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
    if (key !== this.cloudKey) {
      this.cloudKey = key;
      this.cloudShapes.forEach((shape, i) => {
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
      const cloud = this.cloudTinted[slot.shape];
      const x = ((((slot.x + drift * slot.speed - camX * 0.04) % span) + span) % span) - 100;
      const y = Math.round(4 + slot.y * groundY * 0.42);
      ctx.globalAlpha = Math.min(1, 0.55 + m.cloudCover * 0.5);
      ctx.drawImage(cloud, Math.round(x), y);
    }
    // Overcast: a heavy ceiling of cloud at the top of the sky
    if (m.cloudCover > 0.75) {
      ctx.globalAlpha = (m.cloudCover - 0.75) * 3;
      const ceiling = this.cloudTinted[0];
      for (let x = -((Math.round(drift * 0.5) % 60) + 60); x < this.W; x += 40) {
        ctx.drawImage(ceiling, x, -8 + (x % 3));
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
      this.blit(ctx, g.canvas, g.x, g.y, g.w, g.flip);
    }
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

  private drawWater(ctx: CanvasRenderingContext2D, m: Mood, camX: number, waterTop: number): void {
    const { W, H } = this;
    const depth = H - waterTop;
    if (depth <= 0) return;
    const frozen = m.frozen > 0.5;
    const rough = 0.6 + Math.abs(m.wind) * 1.2 + m.rain * 0.8;
    ctx.fillStyle = css(multiply(m.water, m.ambient));
    ctx.fillRect(0, waterTop, W, depth);
    // Mirror the scene row by row, with a sine wobble that grows with depth. The rows are read from one
    // snapshot: reading each row from the canvas being drawn on makes the browser copy the whole canvas
    // every time, which made the lake take most of the frame on tall (phone) screens.
    const squash = Math.min(0.9, (waterTop - 1) / depth);
    const mirror = this.reflection;
    mirror.globalCompositeOperation = 'copy';
    mirror.drawImage(this.canvas, 0, 0);
    mirror.globalCompositeOperation = 'source-over';
    for (let i = 0; i < depth; i++) {
      const sy = waterTop - 1 - Math.floor(i * squash);
      if (sy < 0) break;
      const wave = frozen
        ? 0
        : Math.round(Math.sin(i * 0.55 + this.time * 2.4 + Math.sin(i * 0.13 + this.time) * 1.5) * Math.min(3, rough * (0.3 + i / 40)));
      ctx.drawImage(mirror.canvas, 0, sy, W, 1, wave, waterTop + i, W, 1);
    }
    // Tint and depth fade
    const tint = multiply(frozen ? hex('#d6e8f4') : m.water, m.ambient);
    ctx.globalAlpha = frozen ? 0.5 : 0.34;
    ctx.fillStyle = css(tint);
    ctx.fillRect(0, waterTop, W, depth);
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.07 * (i + 1);
      ctx.fillStyle = '#0a0e1c';
      ctx.fillRect(0, waterTop + Math.round(depth * (0.45 + i * 0.14)), W, depth);
    }
    ctx.globalAlpha = 1;

    // Shoreline highlight
    ctx.fillStyle = css(mix(m.skyLow, [255, 255, 255], 0.4));
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, waterTop, W, 1);

    if (frozen) {
      // Cracks and frost on the ice
      ctx.fillStyle = '#ffffff';
      for (let x = 0; x < W; x++) {
        const wx = x + camX;
        const h = hash2(Math.floor(wx / 3), 0, 81);
        if (h < 0.05) {
          const row = waterTop + 2 + Math.floor(hash2(wx, 1, 81) * (depth - 4));
          ctx.globalAlpha = 0.45;
          ctx.fillRect(x, row, 2 + Math.floor(h * 60), 1);
        } else if (h > 0.97) {
          ctx.globalAlpha = 0.6;
          ctx.fillRect(x, waterTop + 1 + Math.floor(hash2(wx, 2, 81) * depth), 1, 1);
        }
      }
    } else {
      // Shimmering highlights
      ctx.fillStyle = css(mix(m.skyLow, [255, 255, 255], 0.55));
      for (let i = 0; i < 46; i++) {
        const span = W + 40;
        const baseX = hash2(i, 0, 91) * span * 3;
        const x = Math.round((((baseX - camX) % span) + span) % span) - 20;
        const row = waterTop + 2 + Math.floor(hash2(i, 1, 91) * (depth - 3));
        const pulse = Math.sin(this.time * (1 + hash2(i, 2, 91) * 2) + i);
        if (pulse < 0.35) continue;
        ctx.globalAlpha = (pulse - 0.35) * 0.55;
        ctx.fillRect(x, row, 2 + Math.floor(hash2(i, 3, 91) * 5), 1);
      }
    }
    ctx.globalAlpha = 1;

    // Ripples
    ctx.fillStyle = '#e8f4ff';
    for (const r of this.ripples) {
      const cx = loopScreenX(r.x, camX, W);
      const cy = waterTop + r.depth;
      ctx.globalAlpha = Math.max(0, r.life) * 0.7;
      const steps = Math.max(8, Math.round(r.r * 3));
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        ctx.fillRect(Math.round(cx + Math.cos(a) * r.r), Math.round(cy + Math.sin(a) * r.r * 0.3), 1, 1);
      }
    }
    ctx.globalAlpha = 1;

    // A jumping fish
    if (this.fish.active) {
      const f = this.fish;
      const t = f.t / 0.9;
      const sprite = this.sprites.get(ART.critters.fish, this.season);
      const x = Math.round(loopScreenX(f.x + f.dir * t * 12, camX, W));
      const y = Math.round(waterTop - Math.sin(t * Math.PI) * 14 - 2);
      this.blit(ctx, sprite.frames[0], x - (sprite.w >> 1), y - (sprite.h >> 1), sprite.w, f.dir < 0);
    }
  }

  // ─────────────────────────── Drawing helpers ───────────────────────────

  private blit(ctx: CanvasRenderingContext2D, c: HTMLCanvasElement, x: number, y: number, w: number, flip: boolean): void {
    if (!flip) {
      ctx.drawImage(c, x, y);
      return;
    }
    ctx.save();
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(c, 0, 0);
    ctx.restore();
  }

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
    opts: { flip?: boolean; parallax?: number; hit?: Omit<Hit, 'x' | 'y' | 'w' | 'h' | 'img' | 'flip'>; glow?: number; outline?: boolean } = {}
  ): { x: number; y: number; w: number; h: number; s: BakedSprite } {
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
      this.blit(ctx, o, sx - 1, sy - 1, s.w + 2, flip);
    }
    this.blit(ctx, s.frames[f], sx, sy, s.w, flip);
    const glow = s.glow[f];
    if (glow) this.glows.push({ canvas: glow, x: sx, y: sy, w: s.w, flip, power: opts.glow ?? 1 });
    if (opts.hit) this.hits.push({ ...opts.hit, x: sx, y: sy, w: s.w, h: s.h, img: s.images[f], flip });
    return { x: sx, y: sy, w: s.w, h: s.h, s };
  }

  private drawScenery(ctx: CanvasRenderingContext2D, plane: SceneryItem['plane'], camX: number, groundY: number): void {
    // The foreground tufts move with the ground (no parallax): they sit still in front of the characters.
    const parallax = plane === 'back' ? 0.9 : 1;
    this.scenery.forEach((item, index) => {
      if (item.plane !== plane) return;
      if (item.seasons && !item.seasons.includes(this.season)) return;
      if (item.lang && item.lang !== this.lang) return;
      if (item.sprite === ART.props.flowers && this.season === 'winter') return;
      const shake = this.shakes.get(index) ?? 0;
      const wobble = shake > 0 ? Math.round(Math.sin(shake * 40) * Math.min(1, shake * 3)) : 0;
      const box = this.sprite(ctx, item.sprite, 0, item.x + wobble, item.dy ?? 0, camX, groundY, {
        flip: item.flip,
        parallax,
        hit: item.shake && plane === 'main' ? { kind: 'tree', index } : undefined,
        outline: this.hoverHit?.kind === 'tree' && this.hoverHit.index === index
      });
      if (item.sprite === ART.props.lamp && box.x < this.W && box.x + box.w > 0) {
        this.lights.push({ x: box.x + 5, y: box.y + 7, r: 46, color: LAMP_LIGHT, power: this.mood.darkness > 0.25 ? 0.85 : 0 });
      }
    });
  }

  private drawLandmarks(ctx: CanvasRenderingContext2D, camX: number, groundY: number): void {
    for (const id of LOCATION_ORDER) {
      const loc = LOCATIONS[id];
      let frame = 0;
      if (id === 'cv') frame = this.chestOpen ? 1 : 0;
      if (id === 'contact') frame = this.mailFlag > 0 ? 1 : 0;
      if (id === 'about') frame = this.doorOpen > 0 ? 1 : 0;
      const box = this.sprite(ctx, loc.sprite, frame, loc.x, loc.dy ?? 0, camX, groundY, {
        hit: { kind: 'location', id },
        outline: this.hoverId === id
      });
      const cx = box.x + box.w / 2;
      if (id === 'home') {
        const flicker = 0.85 + Math.sin(this.time * 13) * 0.08 + Math.sin(this.time * 7.3) * 0.07;
        this.lights.push({ x: cx, y: box.y + 2, r: 78, color: CAMPFIRE_LIGHT, power: flicker });
      }
      if (id === 'about') {
        this.lights.push({ x: box.x + 21, y: box.y + 48, r: 28, color: WINDOW_LIGHT, power: 0.6 });
        this.lights.push({ x: box.x + 62, y: box.y + 50, r: 26, color: WINDOW_LIGHT, power: 0.6 });
        this.lights.push({ x: box.x + 58, y: box.y + 24, r: 18, color: WINDOW_LIGHT, power: 0.45 });
      }
      // Quest marker over places not visited yet this session
      if (!this.visited.has(id) && id !== 'home') {
        const bob = Math.round(Math.sin(this.time * 3 + loc.x) * 1.5);
        this.sprite(ctx, ART.props.marker, 0, loc.x, -box.h - 6 + bob, camX, groundY, { glow: 1.2 });
      }
    }
  }

  private drawGem(ctx: CanvasRenderingContext2D, camX: number, groundY: number): void {
    if (this.gem.found && this.gem.pop > 1.2) return;
    const lift = this.gem.found ? -Math.sin(Math.min(1, this.gem.pop) * Math.PI * 0.5) * 16 : 0;
    ctx.globalAlpha = this.gem.found ? Math.max(0, 1 - (this.gem.pop - 0.8) * 2.5) : 0.85;
    this.sprite(ctx, ART.props.gem, Math.floor(this.time * 3), HIDDEN_GEM.x, HIDDEN_GEM.y + 3 + lift, camX, groundY, { glow: 0.8 });
    ctx.globalAlpha = 1;
  }

  private drawCritters(ctx: CanvasRenderingContext2D, camX: number, groundY: number): void {
    const m = this.mood;
    // Cat on the cabin porch
    const catFrame = this.cat.blink > 0 ? 2 : this.cat.flick > 0 ? 1 : 0;
    const catHop = this.cat.purr > 0.6 ? -Math.round(Math.sin((this.cat.purr - 0.6) * 8) * 2) : 0;
    this.sprite(ctx, ART.critters.cat, catFrame, CAT_X, catHop, camX, groundY, {
      flip: true,
      hit: { kind: 'cat' },
      outline: this.hoverHit?.kind === 'cat'
    });

    // Sparrows
    for (const s of this.sparrows) {
      if (s.flying) {
        const flap = Math.floor(this.time * 14 + s.homeX) % 2;
        const x = Math.round(loopScreenX(s.x, camX, this.W));
        const y = Math.round(groundY + s.y);
        ctx.fillStyle = '#2a1d1a';
        ctx.fillRect(x - 1, y, 3, 1);
        if (flap) {
          ctx.fillRect(x - 2, y - 1, 1, 1);
          ctx.fillRect(x + 2, y - 1, 1, 1);
        } else {
          ctx.fillRect(x - 2, y + 1, 1, 1);
          ctx.fillRect(x + 2, y + 1, 1, 1);
        }
        continue;
      }
      if (s.away > 0 || m.darkness > 0.6 || m.rain > 0.2) continue;
      const peck = Math.sin(this.time * 5 + s.homeX) > 0.6 ? 1 : 0;
      this.sprite(ctx, ART.critters.sparrow, peck, s.x, 0, camX, groundY, { flip: s.facing < 0, hit: { kind: 'sparrow' } });
    }

    // Pigeon on the mailbox
    const p = this.pigeon;
    if (p.state !== 'away') {
      const perched = p.state === 'perch';
      const x = perched ? LOCATIONS.contact.x : p.x;
      const y = perched ? -27 : p.y;
      const frame = perched ? 0 : 1 + (Math.floor(this.time * 12) % 2);
      this.sprite(ctx, ART.critters.pigeon, frame, x, y, camX, groundY, { hit: perched ? { kind: 'pigeon' } : undefined });
      if (p.state === 'fly') {
        // The letter it carries
        const lx = Math.round(loopScreenX(x, camX, this.W) + 1);
        const ly = Math.round(groundY + y + 1);
        ctx.fillStyle = '#f4ecd6';
        ctx.fillRect(lx, ly, 4, 3);
        ctx.fillStyle = '#c43a3a';
        ctx.fillRect(lx + 1, ly + 1, 2, 1);
      }
    }

    // Butterflies near the flowers
    if (m.butterflies > 0.5) {
      [140, 540, 812].forEach((bx, i) => {
        const t = this.time * (0.7 + i * 0.13) + i * 2;
        const x = bx + Math.sin(t) * 16 + Math.sin(t * 2.3) * 5;
        const y = -12 - Math.sin(t * 1.7) * 7 - Math.abs(Math.sin(t * 6)) * 2;
        this.sprite(ctx, i % 2 ? ART.critters.butterflyBlue : ART.critters.butterfly, Math.floor(this.time * 9 + i), x, y, camX, groundY, {
          flip: Math.cos(t) < 0
        });
      });
    }
  }

  /**
   * Draws the player or Matheus (same body) with the weather accessories: beanie and scarf in winter,
   * a lantern at night, an umbrella in the rain. Returns the screen y of the topmost pixel drawn.
   */
  private drawCharacter(ctx: CanvasRenderingContext2D, who: Hero, camX: number, groundY: number): number {
    const flip = who.facing < 0;
    const { sprite, frame, head } = who.frame();
    const box = this.sprite(ctx, sprite, frame, who.x, Math.round(who.y), camX, groundY, { flip });
    const top = box.y;
    const left = box.x;
    let highest = top + head + 1;
    const handFront = flip ? left + box.w - 12 : left + 11;
    const handBack = flip ? left + box.w - 4 : left + 3;
    if (this.season === 'winter') {
      const winter = this.sprites.get(ART.accessories.winter, this.season);
      this.blit(ctx, winter.frames[0], left, top + head, winter.w, flip);
      highest = Math.min(highest, top + head);
    }
    const night = this.mood.darkness > 0.5;
    if (night) {
      const lantern = this.sprites.get(ART.accessories.lantern, this.season);
      const f = Math.floor(Math.abs(this.time) * 4) % lantern.frames.length;
      const lx = handBack - lantern.ax;
      const ly = top + 15 + head - lantern.ay;
      this.blit(ctx, lantern.frames[f], lx, ly, lantern.w, false);
      const glow = lantern.glow[f];
      if (glow) this.glows.push({ canvas: glow, x: lx, y: ly, w: lantern.w, flip: false, power: 1 });
      this.lights.push({ x: lx + 2, y: ly + 3, r: 38, color: [255, 210, 130], power: 0.75 });
    }
    if (this.mood.rain > 0.3) {
      const umbrella = this.sprites.get(ART.accessories.umbrella, this.season);
      const ux = handFront - (flip ? umbrella.w - umbrella.ax : umbrella.ax);
      const uy = top + 15 + head - umbrella.ay;
      this.blit(ctx, umbrella.frames[0], ux, uy, umbrella.w, flip);
      highest = Math.min(highest, uy);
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

  private ripple(x: number, depth: number, max = 10): void {
    this.ripples.push({ x, depth, r: 1, max, life: 1 });
  }

  private rainSplash(x: number, water: boolean): void {
    if (water) {
      if (this.mood.frozen < 0.5 && this.ripples.length < 40) this.ripple(x, 2 + Math.random() * 30, 4);
      return;
    }
    this.particles.emit({ x, y: -1, vx: (Math.random() - 0.5) * 16, vy: -14, gravity: 120, life: 0.22, color: '#c8d8f0' });
  }

  private scare(s: Sparrow): void {
    if (s.flying) return;
    s.flying = true;
    s.vx = (s.x < this.hero.x ? -1 : 1) * (30 + Math.random() * 20);
    s.vy = -40 - Math.random() * 20;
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

  // ───────────────────────────── Input ─────────────────────────────

  private bindInput(): void {
    const on = <K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      target.addEventListener(type, fn as EventListener, opts);
      this.cleanup.push(() => target.removeEventListener(type, fn as EventListener, opts));
    };
    on(window, 'keydown', (e) => this.onKey(e, true));
    on(window, 'keyup', (e) => this.onKey(e, false));
    on(window, 'blur', () => Object.assign(this.hero.input, { left: false, right: false, run: false, up: false, down: false }));
    on(this.canvas, 'pointermove', (e) => this.onPointerMove(e));
    on(this.canvas, 'pointerleave', () => this.setHover(null));
    on(this.canvas, 'pointerdown', (e) => {
      this.pointerStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    on(this.canvas, 'pointerup', (e) => {
      const start = this.pointerStart;
      this.pointerStart = null;
      if (!start || start.id !== e.pointerId || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
      this.onTap(e);
    });
  }

  private ignoreKeys(e: KeyboardEvent): boolean {
    if (!this.keysOn || e.ctrlKey || e.metaKey || e.altKey) return true;
    const target = e.target as HTMLElement | null;
    if (!target || target === document.body || target === this.canvas) return false;
    if (target.closest('input, textarea, select, [contenteditable], [data-world-keys="off"]')) return true;
    return false;
  }

  private onKey(e: KeyboardEvent, down: boolean): void {
    const key = e.key.toLowerCase();
    if (down) {
      this.konami.push(key);
      if (this.konami.length > KONAMI.length) this.konami.shift();
      if (this.konami.join() === KONAMI.join()) {
        this.konami = [];
        this.celebrate();
        this.callbacks.achievement('konami');
        this.callbacks.sfx('star');
      }
    }
    if (this.ignoreKeys(e)) return;
    const input = this.hero.input;
    const target = e.target as HTMLElement | null;
    const onPage = !!target && target !== document.body && target !== this.canvas;
    switch (key) {
      case 'arrowleft':
      case 'a':
        if (onPage && key === 'arrowleft') return;
        input.left = down;
        break;
      case 'arrowright':
      case 'd':
        if (onPage && key === 'arrowright') return;
        input.right = down;
        break;
      case 'shift':
        input.run = down;
        return;
      case 'arrowup':
      case 'w':
        // On a page the arrows scroll it; still let go of a look that started in the world.
        if (onPage && key === 'arrowup') {
          if (!down) input.up = false;
          return;
        }
        input.up = down;
        break;
      case 'arrowdown':
      case 's':
        if (onPage && key === 'arrowdown') {
          if (!down) input.down = false;
          return;
        }
        input.down = down;
        break;
      case ' ':
        if (onPage) return;
        if (this.inside || this.stepInto) {
          // Inside a place, Space walks him back out instead of jumping.
          if (down && !e.repeat) this.exitPlace(true);
          break;
        }
        if (down && !e.repeat && this.hero.jump()) this.callbacks.sfx('jump');
        break;
      case 'e':
        if (down && !e.repeat) this.interact();
        break;
      default:
        return;
    }
    e.preventDefault();
  }

  private interact(): void {
    const id = this.nearbyId;
    if (id) this.callbacks.navigate(id);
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
    const id = hit?.kind === 'location' ? (hit.id ?? null) : null;
    if (id !== this.hoverId) {
      this.hoverId = id;
      this.callbacks.hover(id);
      if (id) this.callbacks.sfx('hover');
    }
    this.canvas.style.cursor = hit ? 'pointer' : 'default';
  }

  private onPointerMove(e: PointerEvent): void {
    if (e.pointerType !== 'mouse') return;
    const { x, y } = this.toWorld(e);
    this.setHover(this.hitTest(x, y));
  }

  private onTap(e: PointerEvent): void {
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
          this.cat.purr = 1.2;
          for (let i = 0; i < 3; i++) {
            this.particles.emit({ x: CAT_X - 4 + i * 4, y: -14 - i * 3, vy: -12, life: 1.1 + i * 0.2, color: '#ff5a7a', shape: 'heart', sway: 4 });
          }
          this.callbacks.sfx('meow');
          this.callbacks.achievement('cat-friend');
          return;
        case 'tree':
          if (hit.index !== undefined) this.shakeTree(hit.index);
          return;
        case 'sparrow':
          this.sparrows.forEach((s) => this.scare(s));
          return;
        case 'pigeon':
          this.callbacks.navigate('contact');
          return;
      }
    }

    // The hidden crystal
    const gx = loopScreenX(HIDDEN_GEM.x, camX, this.W);
    const gy = groundY + HIDDEN_GEM.y;
    if (!this.gem.found && Math.abs(x - gx) < 6 && Math.abs(y - gy) < 6) {
      this.gem.found = true;
      this.gem.pop = 0;
      this.burst(HIDDEN_GEM.x, HIDDEN_GEM.y - 4, 20, ['#8affff', '#ffffff', '#4ad6ff'], true);
      this.callbacks.sfx('chest');
      this.callbacks.achievement('miner');
      return;
    }

    if (y > waterTop) {
      if (this.mood.frozen > 0.5) {
        this.burst(wx, y - groundY, 6, ['#ffffff', '#d6e8f4']);
        this.callbacks.sfx('step');
      } else {
        this.ripple(wx, y - waterTop, 16);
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

  get hoveredKind(): HitKind | null {
    return this.hoverHit?.kind ?? null;
  }
}
