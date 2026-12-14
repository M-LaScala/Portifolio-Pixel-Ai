import { clamp } from '../engine/random';
import { ART } from '../sprites/catalog';
import type { BakedSprite } from '../sprites/sprite.model';
import { DrawSprite, blit } from './draw';
import { LOCATIONS, loopScreenX } from './layout';
import type { Mood } from './mood';

/** The cat naps on the cabin porch, at this map x. */
export const CAT_X = 430;
/** Where the pigeon perches: on the mailbox, this far above the ground line. */
const PERCH_Y = -27;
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
  /** A fish dives in or out of the lake here. */
  ripple(x: number, depth: number, max: number): void;
  splash(): void;
}

/**
 * The animals of the world: the cat on the porch, the sparrows pecking by the path, the pigeon on
 * the mailbox, the butterflies by the flowers and the fish that jumps out of the lake.
 */
export class Critters {
  private readonly cat = { flick: 0, blink: 0, purr: 0, next: 2 };
  private readonly sparrows: Sparrow[] = [612, 628, 646].map((x, i) => ({
    homeX: x, x, y: 0, vx: 0, vy: 0, flying: false, facing: i % 2 ? 1 : -1, hop: Math.random() * 3, away: 0
  }));
  private pigeon = { state: 'perch' as 'perch' | 'fly' | 'away' | 'land', x: 0, y: 0, t: 0 };
  private readonly fish = { active: false, x: 0, t: 0, dir: 1 as 1 | -1, next: 5 };

  update(dt: number, w: CritterWorld): void {
    // Cat: flicks its tail or blinks now and then.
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

    // Pigeon: flies off with a letter, comes back to the mailbox later.
    const p = this.pigeon;
    p.t += dt;
    if (p.state === 'fly') {
      p.x += 70 * dt;
      p.y -= (34 + p.t * 20) * dt;
      if (p.y < -w.groundY - 20) this.pigeon = { state: 'away', x: 0, y: 0, t: 0 };
    } else if (p.state === 'away' && p.t > 9) {
      this.pigeon = { state: 'land', x: LOCATIONS.contact.x - 90, y: -120, t: 0 };
    } else if (p.state === 'land') {
      const tx = LOCATIONS.contact.x;
      p.x += (tx - p.x) * Math.min(1, dt * 2.2);
      p.y += (PERCH_Y - p.y) * Math.min(1, dt * 2.2);
      if (Math.abs(p.x - tx) < 0.6 && Math.abs(p.y - PERCH_Y) < 0.6) this.pigeon = { state: 'perch', x: tx, y: PERCH_Y, t: 0 };
    }

    // Fish jumping out of the lake (not in winter: it is frozen)
    const f = this.fish;
    if (f.active) {
      f.t += dt;
      if (f.t >= FISH_JUMP) {
        f.active = false;
        w.ripple(f.x + f.dir * 12, 3, 12);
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

  /** Petting the cat makes it hop and purr. */
  pet(): void {
    this.cat.purr = 1.2;
  }

  /** Every sparrow on the ground takes off, away from the hero. */
  scareAll(heroX: number): void {
    this.sparrows.forEach((s) => this.scare(s, heroX));
  }

  /** The pigeon takes off from the mailbox with a letter. */
  sendLetter(): void {
    if (this.pigeon.state === 'perch' || this.pigeon.state === 'land') {
      this.pigeon = { state: 'fly', x: LOCATIONS.contact.x, y: PERCH_Y, t: 0 };
    }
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
    // Cat on the cabin porch
    const catFrame = this.cat.blink > 0 ? 2 : this.cat.flick > 0 ? 1 : 0;
    const catHop = this.cat.purr > 0.6 ? -Math.round(Math.sin((this.cat.purr - 0.6) * 8) * 2) : 0;
    sprite(ctx, ART.critters.cat, catFrame, CAT_X, catHop, camX, groundY, {
      flip: true,
      hit: { kind: 'cat' },
      outline: catHovered
    });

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

    // Pigeon on the mailbox
    const p = this.pigeon;
    if (p.state !== 'away') {
      const perched = p.state === 'perch';
      const x = perched ? LOCATIONS.contact.x : p.x;
      const y = perched ? PERCH_Y : p.y;
      const frame = perched ? 0 : 1 + (Math.floor(time * 12) % 2);
      sprite(ctx, ART.critters.pigeon, frame, x, y, camX, groundY, { hit: perched ? { kind: 'pigeon' } : undefined });
      if (p.state === 'fly') {
        // The letter it carries
        const lx = Math.round(loopScreenX(x, camX, W) + 1);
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
    const y = Math.round(waterTop - Math.sin(t * Math.PI) * 14 - 2);
    blit(ctx, sprite.frames[0], x - (sprite.w >> 1), y - (sprite.h >> 1), sprite.w, f.dir < 0);
  }

  private scare(s: Sparrow, heroX: number): void {
    if (s.flying) return;
    s.flying = true;
    s.vx = (s.x < heroX ? -1 : 1) * (30 + Math.random() * 20);
    s.vy = -40 - Math.random() * 20;
  }
}
