import { clamp } from '../engine/random';
import { ART } from '../sprites/catalog';
import type { BakedSprite } from '../sprites/sprite.model';
import { DrawSprite, blit } from './draw';
import { loopScreenX } from './layout';
import type { Mood } from './mood';

/** Michael Jackson roams the cabin's yard, between these map x. */
const CAT_MIN = 452;
const CAT_MAX = 624;
const CAT_WALK = 14;
/** In the rain he naps on the cabin porch, under the eaves. */
const CAT_SHELTER = 518;
/** Sprite frames: 0-1 walk, 2 sit, 3 lie, 4 lick a paw, 5 stretch. */
type CatPose = 'walk' | 'sit' | 'lie' | 'lick' | 'stretch';
const CAT_FRAME: Record<Exclude<CatPose, 'walk'>, number> = { sit: 2, lie: 3, lick: 4, stretch: 5 };
/** How far below the shoreline the fish jumps (lake px), and how high. */
const FISH_DEPTH = 12;
const FISH_ARC = 9;
/** Seconds a fish takes to jump out of the lake and dive back in. */
const FISH_JUMP = 0.9;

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

/** What the critters need to know about the rest of the world each frame. */
export interface CritterWorld {
  heroX: number;
  heroMoving: boolean;
  mood: Mood;
  camX: number;
  W: number;
  groundY: number;
  /** Reduced motion: the cat stays put. */
  reduced: boolean;
  /** A fish dives in or out of the lake here. */
  ripple(x: number, depth: number, max: number): void;
  splash(): void;
}

/**
 * The animals of the world: Michael Jackson the cat around the cabin, the sparrows pecking by the
 * path, the butterflies by the flowers and the fish that jumps out of the lake.
 */
export class Critters {
  /** The cat strolls to a spot, then sits, naps, licks a paw or stretches for a while. */
  private readonly cat = { x: 540, facing: 1 as 1 | -1, pose: 'sit' as CatPose, target: 540, time: 4, purr: 0, walk: 0 };
  private readonly sparrows: Sparrow[] = [712, 728, 746].map((x, i) => ({
    homeX: x, x, y: 0, vx: 0, vy: 0, flying: false, facing: i % 2 ? 1 : -1, hop: Math.random() * 3, away: 0
  }));
  private readonly fish = { active: false, x: 0, t: 0, dir: 1 as 1 | -1, next: 5 };

  /** Map x of the cat (for the hearts and its name tag). */
  get catX(): number {
    return this.cat.x;
  }

  update(dt: number, w: CritterWorld): void {
    this.updateCat(dt, w.reduced, w.mood.rain > 0.3);

    // Sparrows: peck around, flee when the hero comes close, come back later.
    const hidden = w.mood.darkness > 0.6 || w.mood.rain > 0.2;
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
        if (s.away <= 0 && Math.abs(w.heroX - s.homeX) < 60) s.away = 2;
        if (s.away <= 0) {
          s.x = s.homeX;
          s.y = 0;
        }
        continue;
      }
      if (hidden) continue;
      if (Math.abs(w.heroX - s.x) < 22 && w.heroMoving) this.scare(s, w.heroX);
      s.hop -= dt;
      if (s.hop <= 0) {
        s.hop = 0.6 + Math.random() * 2.2;
        if (Math.random() < 0.4) s.facing = s.facing === 1 ? -1 : 1;
        s.x = clamp(s.x + s.facing * (2 + Math.random() * 4), s.homeX - 16, s.homeX + 16);
      }
    }

    // Fish jumping out of the lake (not in winter: it is frozen)
    const f = this.fish;
    if (f.active) {
      f.t += dt;
      if (f.t >= FISH_JUMP) {
        f.active = false;
        w.ripple(f.x + f.dir * 12, FISH_DEPTH, 12);
        w.splash();
      }
    } else if (w.mood.frozen < 0.5) {
      f.next -= dt;
      if (f.next <= 0) {
        f.next = 7 + Math.random() * 12;
        f.active = true;
        f.t = 0;
        f.dir = Math.random() < 0.5 ? 1 : -1;
        f.x = w.camX + w.W * (0.2 + Math.random() * 0.5);
        w.ripple(f.x, 3, 10);
      }
    }
  }

  /** Petting the cat makes it hop and purr; it stops to enjoy it (sitting down if it was walking). */
  pet(): void {
    const cat = this.cat;
    cat.purr = 1.2;
    if (cat.pose === 'walk') {
      cat.pose = 'sit';
      cat.target = cat.x;
    }
    cat.time = Math.max(cat.time, 3);
  }

  private updateCat(dt: number, reduced: boolean, raining: boolean): void {
    const cat = this.cat;
    cat.purr = Math.max(0, cat.purr - dt);
    // Rain: off to the porch, and a long nap there until it stops.
    if (raining && !reduced && cat.pose !== 'walk' && Math.abs(cat.x - CAT_SHELTER) > 1) {
      cat.pose = 'walk';
      cat.target = CAT_SHELTER;
    }
    if (raining && cat.pose !== 'walk' && Math.abs(cat.x - CAT_SHELTER) <= 1) {
      cat.pose = 'lie';
      cat.time = 5;
    }
    if (reduced) {
      // Reduced motion: it naps in place.
      if (cat.pose === 'walk') cat.pose = 'sit';
      return;
    }
    if (cat.pose === 'walk') {
      const d = cat.target - cat.x;
      cat.walk += dt;
      if (Math.abs(d) < 0.5) {
        cat.x = cat.target;
        const roll = Math.random();
        cat.pose = roll < 0.35 ? 'sit' : roll < 0.6 ? 'lie' : roll < 0.85 ? 'lick' : 'stretch';
        cat.time = cat.pose === 'lie' ? 9 + Math.random() * 8 : cat.pose === 'stretch' ? 1.6 : 3 + Math.random() * 4;
      } else {
        cat.facing = d < 0 ? -1 : 1;
        cat.x += Math.sign(d) * Math.min(Math.abs(d), CAT_WALK * dt);
      }
      return;
    }
    cat.time -= dt;
    if (cat.time > 0) return;
    // Done resting: now and then a stretch before moving on, otherwise off to another spot.
    if (cat.pose === 'lie' && Math.random() < 0.6) {
      cat.pose = 'stretch';
      cat.time = 1.6;
      return;
    }
    cat.pose = 'walk';
    const span = 30 + Math.random() * 60;
    const dir = cat.x - CAT_MIN < 40 ? 1 : CAT_MAX - cat.x < 40 ? -1 : Math.random() < 0.5 ? -1 : 1;
    cat.target = clamp(cat.x + dir * span, CAT_MIN, CAT_MAX);
  }

  /** Every sparrow on the ground takes off, away from the hero. */
  scareAll(heroX: number): void {
    this.sparrows.forEach((s) => this.scare(s, heroX));
  }

  draw(
    ctx: CanvasRenderingContext2D,
    sprite: DrawSprite,
    camX: number,
    groundY: number,
    W: number,
    time: number,
    m: Mood,
    catHovered: boolean
  ): void {
    // Michael Jackson
    const cat = this.cat;
    const frame = cat.pose === 'walk' ? Math.floor(cat.walk * 6) % 2 : CAT_FRAME[cat.pose];
    const hop = cat.purr > 0.6 ? -Math.round(Math.sin((cat.purr - 0.6) * 8) * 2) : 0;
    sprite(ctx, ART.critters.cat, frame, cat.x, hop, camX, groundY, {
      flip: cat.facing < 0,
      hit: { kind: 'cat' },
      outline: catHovered
    });
    if (cat.pose === 'lie') {
      // A little "z" drifting up from the nap
      const t = (time * 0.6) % 1;
      const zx = Math.round(loopScreenX(cat.x + cat.facing * 5, camX, W) + t * 4);
      const zy = Math.round(groundY - 12 - t * 10);
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = '#f4ecd6';
      ctx.fillRect(zx, zy, 3, 1);
      ctx.fillRect(zx + 1, zy + 1, 1, 1);
      ctx.fillRect(zx, zy + 2, 3, 1);
      ctx.globalAlpha = 1;
    }

    // Sparrows
    for (const s of this.sparrows) {
      if (s.flying) {
        const flap = Math.floor(time * 14 + s.homeX) % 2;
        const x = Math.round(loopScreenX(s.x, camX, W));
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
      const peck = Math.sin(time * 5 + s.homeX) > 0.6 ? 1 : 0;
      sprite(ctx, ART.critters.sparrow, peck, s.x, 0, camX, groundY, { flip: s.facing < 0, hit: { kind: 'sparrow' } });
    }

    // Butterflies near the flowers
    if (m.butterflies > 0.5) {
      [140, 640, 912].forEach((bx, i) => {
        const t = time * (0.7 + i * 0.13) + i * 2;
        const x = bx + Math.sin(t) * 16 + Math.sin(t * 2.3) * 5;
        const y = -12 - Math.sin(t * 1.7) * 7 - Math.abs(Math.sin(t * 6)) * 2;
        sprite(ctx, i % 2 ? ART.critters.butterflyBlue : ART.critters.butterfly, Math.floor(time * 9 + i), x, y, camX, groundY, {
          flip: Math.cos(t) < 0
        });
      });
    }
  }

  /** The jumping fish, drawn over the lake. */
  drawFish(ctx: CanvasRenderingContext2D, sprite: BakedSprite, camX: number, waterTop: number, W: number): void {
    const f = this.fish;
    if (!f.active) return;
    const t = f.t / FISH_JUMP;
    const x = Math.round(loopScreenX(f.x + f.dir * t * 12, camX, W));
    // Out in the lake, not at its edge: a jump from the shoreline rose over the bank's dirt.
    const y = Math.round(waterTop + FISH_DEPTH - Math.sin(t * Math.PI) * FISH_ARC);
    blit(ctx, sprite.frames[0], x - (sprite.w >> 1), y - (sprite.h >> 1), sprite.w, f.dir < 0);
  }

  private scare(s: Sparrow, heroX: number): void {
    if (s.flying) return;
    s.flying = true;
    s.vx = (s.x < heroX ? -1 : 1) * (30 + Math.random() * 20);
    s.vy = -40 - Math.random() * 20;
  }
}
