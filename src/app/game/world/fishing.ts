import { Atmosphere } from '../../core/atmosphere/atmosphere.model';
import type { Sfx } from '../../core/audio/audio.service';
import { CatchDef, CatchId, DIFFICULTY, pickCatch } from '../../core/fishing/fishing.model';

/**
 * The fishing mini game at the bridge, played in the world: cast, wait for the float to sink, hook it
 * in time, then reel — hold to pull, let go before the line snaps, and keep the needle in the green
 * zone until the catch bar fills. One button (E, Space or a press on the screen) does everything.
 */

export type FishPhase = 'ready' | 'cast' | 'wait' | 'bite' | 'reel' | 'caught' | 'lost';
export type LostReason = 'early' | 'missed' | 'snapped' | 'slack';

/** What the page shows about the game (changes only when the phase does). */
export interface FishingState {
  phase: FishPhase;
  catch?: CatchId;
  /** First time this catch is in the notebook. */
  first?: boolean;
  reason?: LostReason;
  /** Waiting: something is nibbling (a false alarm, the real bite is still to come). */
  nibble?: boolean;
  /** Ready: the line has already been cast before (so the button casts it again). */
  again?: boolean;
}

export interface FishingHost {
  atmosphere(): Atmosphere;
  sfx(sfx: Sfx): void;
  /** The phase changed: tell the page. */
  changed(state: FishingState): void;
  /** Something was landed: log it. Returns true the first time. */
  landed(id: CatchId): boolean;
  /** Accessibility: a press starts pulling and the next one lets go (no holding), with longer to hook. */
  toggleReel(): boolean;
}

/** Screen-space helpers the engine gives the game each frame. */
export interface FishingView {
  /** Screen x of a world x. */
  sx(x: number): number;
  groundY: number;
  time: number;
  frozen: boolean;
  reduced: boolean;
  drawSprite(ctx: CanvasRenderingContext2D, id: string, x: number, y: number): void;
}

const CAST_TIME = 0.55;
const CAUGHT_TIME = 3;
/** A landed catch can be dismissed with a press after this. */
const CAUGHT_LOCK = 1;
/** What went wrong stays up this long; presses do nothing meanwhile (they used to cast again by mistake). */
const LOST_TIME = 2;
/** Presses right after getting ready or casting are leftovers of the previous one. */
const SETTLE_TIME = 0.35;
/** Seconds to react to a bite: the easiest catch, how much the hardest takes off, and the no-holding factor. */
const BITE = { base: 1.9, hard: 0.6, assist: 2 };
/** The float lands this far in front of the hero (world px). */
const CAST_REACH = 22;
/** Rod tip relative to the hero's feet, facing right. */
const TIP = { x: 13, y: -23 };
const HAND = { x: 3, y: -11 };

export class FishingGame {
  phase: FishPhase = 'ready';
  /** Seconds in the current phase. */
  private t = 0;
  private holding = false;
  /** 0 slack .. 1 snaps. */
  tension = 0;
  /** 0 escapes .. 1 landed. */
  progress = 0;
  private hooked: CatchDef | null = null;
  private waitFor = 0;
  private biteWindow = 0;
  /** Times of the false nibbles still to come before the bite. */
  private nibbles: number[] = [];
  private nibble = 0;
  private nibbleSaid = 0;
  private casts = 0;
  private dashIn = 0;
  private dash = 0;
  private dashLeft = 0;
  private reelTick = 0;
  private splashIn = 0;
  private ripples: { age: number; size: number }[] = [];

  constructor(
    /** World x the hero stands at (facing right). */
    readonly heroX: number,
    private readonly host: FishingHost
  ) {
    this.emit();
  }

  get floatX(): number {
    return this.heroX + CAST_REACH;
  }

  /** E / Space / a press on the screen: `down` on press, false on release. */
  press(down: boolean): void {
    const toggle = this.host.toggleReel();
    if (toggle && this.phase === 'reel') {
      if (down) this.holding = !this.holding;
      return;
    }
    this.holding = down;
    if (!down) return;
    switch (this.phase) {
      case 'ready':
        if (this.casts && this.t < SETTLE_TIME) break;
        this.casts++;
        this.to('cast');
        this.host.sfx('cast');
        break;
      case 'wait':
        if (this.t >= SETTLE_TIME) this.lose('early');
        break;
      case 'bite':
        this.to('reel');
        this.tension = 0.4;
        this.progress = 0.3;
        this.dashIn = 0.6;
        this.host.sfx('click');
        break;
      case 'caught':
        if (this.t > CAUGHT_LOCK) this.to('ready');
        break;
    }
  }

  update(dt: number): void {
    this.t += dt;
    for (const r of this.ripples) r.age += dt;
    this.ripples = this.ripples.filter((r) => r.age < 1.2);
    switch (this.phase) {
      case 'cast':
        if (this.t >= CAST_TIME) {
          this.to('wait');
          this.host.sfx('splash');
          this.ripple(1);
          const a = this.host.atmosphere();
          // Fish bite sooner in the rain and at dawn/dusk.
          const lively = (a.weather === 'rain' || a.weather === 'storm' ? 0.75 : 1) * (a.time === 'dawn' || a.time === 'dusk' ? 0.8 : 1);
          this.waitFor = (2.4 + Math.random() * 3) * lively;
          // One or two false nibbles, spread over the wait: something always happens before the bite.
          const count = this.waitFor > 3 ? 2 : 1;
          this.nibbles = Array.from({ length: count }, (_, i) => (this.waitFor * (i + 0.7 + Math.random() * 0.4)) / (count + 0.7));
          this.nibble = 0;
          this.nibbleSaid = 0;
        }
        break;
      case 'wait':
        this.nibble = Math.max(0, this.nibble - dt * 3);
        if (this.nibbles.length && this.t >= this.nibbles[0]) {
          this.nibbles.shift();
          this.nibble = 1;
          this.nibbleSaid = 0.9;
          this.ripple(0.5);
          this.host.sfx('nibble');
          this.emit({ nibble: true });
        } else if (this.nibbleSaid > 0) {
          this.nibbleSaid -= dt;
          if (this.nibbleSaid <= 0) this.emit();
        }
        if (this.t >= this.waitFor) {
          this.hooked = pickCatch(this.host.atmosphere(), Math.random());
          this.biteWindow = (BITE.base - DIFFICULTY[this.hooked.rarity] * BITE.hard) * (this.host.toggleReel() ? BITE.assist : 1);
          this.splashIn = 0;
          this.to('bite');
          this.ripple(1);
          this.host.sfx('bite');
        }
        break;
      case 'bite':
        // The float keeps splashing for as long as the bite lasts.
        this.splashIn -= dt;
        if (this.splashIn <= 0) {
          this.splashIn = 0.3;
          this.ripple(1);
        }
        if (this.t >= this.biteWindow) this.lose('missed');
        break;
      case 'reel':
        this.reel(dt);
        break;
      case 'caught':
        if (this.t >= CAUGHT_TIME) this.to('ready');
        break;
      case 'lost':
        if (this.t >= LOST_TIME) this.to('ready');
        break;
    }
  }

  /** The green zone of the tension meter for the fish on the line. */
  zone(): { from: number; to: number } {
    const d = this.hooked ? DIFFICULTY[this.hooked.rarity] : 0.3;
    const half = 0.22 - d * 0.1;
    return { from: 0.55 - half, to: 0.55 + half };
  }

  private reel(dt: number): void {
    const d = DIFFICULTY[this.hooked!.rarity];
    // Holding pulls the line tight; letting go eases it.
    this.tension += (this.holding ? 0.5 + d * 0.25 : -0.62) * dt;
    // The fish fights back in bursts: mostly pulling away (tighter), sometimes swimming at you.
    this.dashIn -= dt;
    if (this.dashIn <= 0) {
      const strength = (0.18 + d * 0.55) * (0.6 + Math.random() * 0.8);
      this.dash = Math.random() < 0.75 ? strength : -strength * 0.7;
      this.dashLeft = 0.35;
      this.dashIn = 1.7 - d * 0.9 + Math.random() * 0.8;
      if (d > 0.1) this.ripple(0.5);
    }
    if (this.dashLeft > 0) {
      const step = Math.min(dt, this.dashLeft);
      this.tension += (this.dash * step) / 0.35;
      this.dashLeft -= step;
    }
    this.tension = Math.max(0, this.tension);
    const { from, to } = this.zone();
    const inZone = this.tension >= from && this.tension <= to;
    this.progress += (inZone ? 0.3 - d * 0.12 : -0.13) * dt;
    if (this.holding) {
      this.reelTick -= dt;
      if (this.reelTick <= 0) {
        this.reelTick = 0.09;
        this.host.sfx('reel');
      }
    }
    if (this.tension >= 1) {
      this.host.sfx('snap');
      this.lose('snapped');
    } else if (this.progress <= 0) {
      this.lose('slack');
    } else if (this.progress >= 1) {
      const id = this.hooked!.id;
      const first = this.host.landed(id);
      this.host.sfx('catch');
      this.ripple(1.2);
      this.to('caught', { catch: id, first });
    }
  }

  private lose(reason: LostReason): void {
    this.to('lost', { reason });
  }

  private to(phase: FishPhase, extra: Partial<FishingState> = {}): void {
    this.phase = phase;
    this.t = 0;
    if (phase === 'ready' || phase === 'cast') this.hooked = phase === 'ready' ? null : this.hooked;
    this.emit(extra);
  }

  private emit(extra: Partial<FishingState> = {}): void {
    this.host.changed({ phase: this.phase, again: this.casts > 0, ...extra });
  }

  private ripple(size: number): void {
    this.ripples.push({ age: 0, size });
  }

  // ───────────────────────────── Drawing ─────────────────────────────

  /** The rod, the line, the float and its ripples, and a landed catch (in the world, lit like it). */
  drawWorld(ctx: CanvasRenderingContext2D, v: FishingView): void {
    const hx = Math.round(v.sx(this.heroX));
    const gy = Math.round(v.groundY);
    const surface = gy + 10;
    const fx = Math.round(v.sx(this.floatX));
    const out = this.phase === 'wait' || this.phase === 'bite' || this.phase === 'reel';

    // Rod: from the hand to the tip; it bends toward the water as the line tightens.
    const pull = this.phase === 'reel' ? this.tension : this.phase === 'bite' ? 0.5 + Math.sin(v.time * 40) * 0.2 : 0;
    const tip = { x: hx + TIP.x - Math.round(pull * 2), y: gy + TIP.y + Math.round(pull * 6) };
    const hand = { x: hx + HAND.x, y: gy + HAND.y };
    line(ctx, hand.x, hand.y + 1, tip.x, tip.y + 1, '#2a1d1a');
    line(ctx, hand.x, hand.y, tip.x, tip.y, '#c4904e');
    line(ctx, hand.x, hand.y, hand.x + 2, hand.y - 2, '#6e4426');
    ctx.fillStyle = '#8e8a7c';
    ctx.fillRect(hand.x + 1, hand.y, 2, 2); // the reel

    // Float: flies out on the cast, bobs while waiting, dips on a nibble, sinks on a bite.
    let bx = fx;
    let by = surface;
    if (this.phase === 'cast') {
      const k = Math.min(1, this.t / CAST_TIME);
      bx = Math.round(tip.x + (fx - tip.x) * k);
      by = Math.round(tip.y + (surface - tip.y) * k - Math.sin(k * Math.PI) * 14);
    } else if (out) {
      const bob = v.reduced ? 0 : Math.round(Math.sin(v.time * 2.4) * 0.6);
      by = surface + bob + (this.phase === 'wait' ? Math.round(this.nibble * 1.4) : this.phase === 'bite' ? 2 : 1);
      if (this.phase === 'bite' && !v.reduced) bx = fx + Math.round(Math.sin(v.time * 34));
      if (this.phase === 'reel') bx = fx - Math.round(Math.sin(v.time * 9) * this.tension * 2);
    }
    if (this.phase === 'cast' || out) {
      // The line sags when slack and goes straight when tight.
      const sag = this.phase === 'reel' ? (1 - this.tension) * 4 : this.phase === 'cast' ? 1 : 3;
      ctx.fillStyle = 'rgba(240, 236, 220, 0.85)';
      const steps = Math.max(8, Math.abs(by - tip.y) + Math.abs(bx - tip.x));
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const x = tip.x + (bx - tip.x) * k;
        const y = tip.y + (by - 2 - tip.y) * k + Math.sin(k * Math.PI) * sag;
        ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      if (out && v.frozen) {
        // Ice fishing: a dark hole in the frozen river under the float.
        ctx.fillStyle = '#1e3a54';
        ctx.fillRect(fx - 3, surface, 7, 2);
        ctx.fillRect(fx - 2, surface + 2, 5, 1);
      }
      // The float: red cap over a white body (only the cap shows when it sinks).
      ctx.fillStyle = '#2a1d1a';
      ctx.fillRect(bx - 1, by - 3, 4, 4);
      ctx.fillStyle = '#e0574a';
      ctx.fillRect(bx, by - 2, 2, 1);
      if (this.phase !== 'bite') {
        ctx.fillStyle = '#fff6e0';
        ctx.fillRect(bx, by - 1, 2, 1);
      }
    }
    // Ripples spread out on the surface.
    for (const r of this.ripples) {
      const w = Math.round(2 + r.age * 9 * r.size);
      ctx.globalAlpha = Math.max(0, (1 - r.age / 1.2) * 0.8);
      ctx.fillStyle = v.frozen ? '#c9e4f4' : '#e8f6ff';
      ctx.fillRect(fx - w, surface, 2, 1);
      ctx.fillRect(fx + w - 1, surface, 2, 1);
    }
    ctx.globalAlpha = 1;

    // A landed catch jumps out of the water and floats over the hero's head.
    if (this.phase === 'caught' && this.hooked) {
      const k = Math.min(1, this.t / 0.5);
      const x = this.floatX + (this.heroX - this.floatX) * k;
      const lift = -30 - (v.reduced ? 0 : Math.sin(v.time * 3) * 1.5);
      const y = 10 + (lift - 10) * k - Math.sin(k * Math.PI) * 10;
      v.drawSprite(ctx, this.hooked.sprite, x, Math.round(y));
    }
  }

  /** Over the lake, never darkened: the fish below, the "!" of a bite, and the tension meter while reeling. */
  drawUi(ctx: CanvasRenderingContext2D, v: FishingView): void {
    if (this.phase === 'wait' && !v.frozen) this.drawShadow(ctx, v);
    if (this.phase === 'bite') this.drawBite(ctx, v);
    if (this.phase !== 'reel') return;
    const x = Math.round(v.sx(this.heroX)) - 16;
    const top = Math.round(v.groundY) - 40;
    const h = 30;
    const danger = this.tension > 0.85 && Math.sin(v.time * 30) > 0;
    // Frame
    ctx.fillStyle = '#1d1626';
    ctx.fillRect(x - 1, top - 1, 9, h + 2);
    ctx.fillStyle = danger ? '#7a2030' : '#3a3450';
    ctx.fillRect(x, top, 5, h);
    // Green zone (tension grows upward)
    const { from, to } = this.zone();
    const yOf = (value: number) => top + h - 1 - Math.round(Math.min(1, value) * (h - 1));
    ctx.fillStyle = '#6cc24a';
    ctx.fillRect(x, yOf(to), 5, yOf(from) - yOf(to) + 1);
    ctx.fillStyle = '#4e9a34';
    ctx.fillRect(x, yOf(to), 5, 1);
    ctx.fillRect(x, yOf(from), 5, 1);
    // Needle
    const ny = yOf(this.tension);
    ctx.fillStyle = '#1d1626';
    ctx.fillRect(x - 1, ny - 1, 7, 3);
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(x - 1, ny, 7, 1);
    // Catch bar
    ctx.fillStyle = '#2a2440';
    ctx.fillRect(x + 6, top, 1, h);
    const filled = Math.round(Math.max(0, Math.min(1, this.progress)) * h);
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(x + 6, top + h - filled, 1, filled);
  }

  /** A fish's shadow circling under the float while the hero waits, closer and closer until it bites. */
  private drawShadow(ctx: CanvasRenderingContext2D, v: FishingView): void {
    const near = Math.min(1, this.t / this.waitFor);
    const reach = 26 - near * 22;
    const angle = v.reduced ? 0.6 : this.t * 1.5;
    const x = Math.round(v.sx(this.floatX) + Math.cos(angle) * reach);
    const y = Math.round(v.groundY) + 33 - Math.round(near * 15) + Math.round(Math.sin(angle) * 2);
    const dir = Math.sin(angle) > 0 ? -1 : 1;
    ctx.globalAlpha = 0.45 + near * 0.3;
    ctx.fillStyle = '#0b1a2c';
    ctx.fillRect(x - 4, y, 8, 1);
    ctx.fillRect(x - 5, y + 1, 10, 1);
    ctx.fillRect(x - 4, y + 2, 8, 1);
    // Tail, behind the way it swims.
    const tail = dir > 0 ? x - 8 : x + 5;
    ctx.fillRect(tail, y, 2, 3);
    ctx.fillRect(dir > 0 ? x - 6 : x + 5, y + 1, 1, 1);
    ctx.globalAlpha = 1;
  }

  /** The bite: a big "!" balloon over the hero's head and drops flying off the float. */
  private drawBite(ctx: CanvasRenderingContext2D, v: FishingView): void {
    const w = 11;
    const h = 15;
    // It pops up in the first tenth of a second, then shakes.
    const pop = v.reduced ? 1 : Math.min(1, this.t / 0.1);
    const shake = v.reduced ? 0 : Math.round(Math.sin(v.time * 30));
    const x = Math.round(v.sx(this.heroX)) - (w >> 1) + shake;
    const y = Math.round(v.groundY) - 33 - Math.round(h * pop);
    ctx.fillStyle = '#2a1d1a';
    ctx.fillRect(x + 1, y, w - 2, h);
    ctx.fillRect(x, y + 1, w, h - 2);
    ctx.fillRect(x + 4, y + h, 3, 1);
    ctx.fillRect(x + 5, y + h + 1, 1, 1);
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = '#d8342c';
    ctx.fillRect(x + 4, y + 3, 3, 6);
    ctx.fillRect(x + 4, y + 10, 3, 2);

    if (v.reduced) return;
    const fx = Math.round(v.sx(this.floatX));
    const surface = Math.round(v.groundY) + 10;
    const k = (this.t % 0.45) / 0.45;
    ctx.fillStyle = v.frozen ? '#ffffff' : '#e8f6ff';
    for (const [dx, up] of [[-7, 7], [-3, 10], [4, 10], [8, 6]]) {
      ctx.fillRect(fx + Math.round(dx * k), surface - Math.round(Math.sin(k * Math.PI) * up), 1, k < 0.6 ? 2 : 1);
    }
  }
}

/** A 1-px line between two points. */
function line(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string): void {
  ctx.fillStyle = color;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), 1, 1);
  }
}
