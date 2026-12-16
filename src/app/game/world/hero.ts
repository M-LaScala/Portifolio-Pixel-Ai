import { ART } from '../sprites/catalog';
import { rigOf, type CharacterRig, type Hands } from '../sprites/rigs';
/**
 * The player character's movement and animation state. Rendering lives in the engine; this class
 * only decides where the hero is and which frame to show.
 */

export const WALK_SPEED = 56;
export const RUN_SPEED = 112;
const GRAVITY = 420;
/** About 24 px high: over the cat, and a good look at the taller village. */
const JUMP_VELOCITY = -142;

export interface HeroInput {
  left: boolean;
  right: boolean;
  run: boolean;
  /** Held up / down: look at the sky / the river (standing, walking or jumping). */
  up: boolean;
  down: boolean;
}

export interface HeroEvents {
  step(): void;
  land(): void;
  arrived(): void;
}

export class Hero {
  x: number;
  /** Height above the ground line (negative = up). */
  y = 0;
  vy = 0;
  facing: 1 | -1 = 1;
  speed = 0;
  target: number | null = null;
  travelSpeed = WALK_SPEED;
  /** Facing to adopt when the travel target is reached. */
  arrivalFacing: 1 | -1 | null = null;
  readonly input: HeroInput = { left: false, right: false, run: false, up: false, down: false };
  /** Distance moved because of the player (feeds the "first steps" achievement). */
  playerDistance = 0;

  private animTime = 0;
  private stepTime = 0;
  private moveDir: 1 | -1 = 1;

  /** Where the head and hands are on this body, and how its walk runs (sprites/rigs.ts). */
  readonly rig: CharacterRig;

  /** `skin` is the sprite prefix (see ART.characters in sprites/catalog.ts): the player or Matheus. */
  constructor(
    x: number,
    readonly skin: string = ART.characters.player
  ) {
    this.x = x;
    this.rig = rigOf(skin);
  }

  get onGround(): boolean {
    return this.y >= 0 && this.vy >= 0;
  }

  get anim(): 'idle' | 'walk' | 'jump' | 'look-up' | 'look-down' {
    if (!this.onGround) return 'jump';
    if (this.speed > 1) return 'walk';
    if (this.gaze < 0) return 'look-up';
    if (this.gaze > 0) return 'look-down';
    return 'idle';
  }

  /** -1 looking up, 1 looking down, 0 straight ahead. Walking keeps the gaze (the walk has look-up/down frames). */
  get gaze(): -1 | 0 | 1 {
    const { up, down } = this.input;
    return up ? -1 : down ? 1 : 0;
  }

  get moving(): boolean {
    return this.speed > 1 || !this.onGround;
  }

  jump(): boolean {
    if (!this.onGround) return false;
    this.vy = JUMP_VELOCITY;
    this.y = -0.01;
    return true;
  }

  travelTo(x: number, speed: number, arrivalFacing: 1 | -1 | null = null): void {
    this.target = x;
    this.travelSpeed = speed;
    this.arrivalFacing = arrivalFacing;
  }

  teleport(x: number, facing: 1 | -1 = this.facing): void {
    this.x = x;
    this.target = null;
    this.speed = 0;
    this.facing = facing;
  }

  update(dt: number, minX: number, maxX: number, events: HeroEvents): void {
    let dir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    let speed = 0;
    if (dir !== 0) {
        this.target = null;
      speed = this.input.run ? RUN_SPEED : WALK_SPEED;
      this.facing = dir as 1 | -1;
    } else if (this.target !== null) {
      const d = this.target - this.x;
      if (Math.abs(d) < 1) {
        // Stop on the spot: easing the speed down here would slide a few pixels past the destination.
        this.x = this.target;
        this.target = null;
        this.speed = 0;
        if (this.arrivalFacing) this.facing = this.arrivalFacing;
        events.arrived();
      } else {
        dir = Math.sign(d);
        this.facing = dir as 1 | -1;
        speed = Math.min(this.travelSpeed, Math.abs(d) / dt);
      }
    }
    if (dir !== 0) this.moveDir = dir as 1 | -1;
    // Ease speed changes so starts and stops feel weighty.
    this.speed += (speed - this.speed) * Math.min(1, dt * 14);
    if (speed === 0 && this.speed < 2) this.speed = 0;
    let step = this.moveDir * this.speed * dt;
    if (this.target !== null) {
      const remaining = this.target - this.x;
      if (Math.sign(step) !== Math.sign(remaining) || Math.abs(step) > Math.abs(remaining)) step = remaining;
    }
    const before = this.x;
    this.x = Math.max(minX, Math.min(maxX, this.x + step));
    if (this.input.left || this.input.right) this.playerDistance += Math.abs(this.x - before);

    if (!this.onGround || this.vy < 0) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= 0) {
        this.y = 0;
        this.vy = 0;
        events.land();
      }
    }

    const rate = this.anim === 'walk' ? Math.max(0.7, Math.min(2.2, this.speed / WALK_SPEED)) : 1;
    this.animTime += dt * rate;
    if (this.anim === 'walk') {
      this.stepTime += dt * rate;
      if (this.stepTime > 0.22) {
        this.stepTime = 0;
        events.step();
      }
    }
  }

  /**
   * The sprite and frame to draw, with where the head and the hands are in it (for the accessories).
   * In the rain, standing and walking use the frames that hold the umbrella (`holding`); a jump keeps
   * the separate umbrella, raised with the hand.
   */
  frame(rain = false): { sprite: string; frame: number; head: number; hands: Hands; holding: boolean } {
    const { head, hands, walkFrames, walkFps } = this.rig;
    if (rain && this.anim !== 'jump') {
      const walking = this.anim === 'walk';
      const frame = walking ? Math.floor(this.animTime * walkFps) % walkFrames : Math.floor(this.animTime * 2) % 2;
      const free = (walking ? this.rig.rain.walk : this.rig.rain.idle)[frame];
      return { sprite: `${this.skin}.rain-${walking ? 'walk' : 'idle'}`, frame, head: 0, hands: { front: free, back: free }, holding: true };
    }
    return { ...this.pose(), holding: false };
  }

  private pose(): { sprite: string; frame: number; head: number; hands: Hands } {
    const { head, hands, walkFrames, walkFps } = this.rig;
    switch (this.anim) {
      case 'jump':
        return { sprite: `${this.skin}.jump`, frame: 0, head: head.jump, hands: hands.jump };
      case 'look-up':
      case 'look-down':
        return { sprite: `${this.skin}.${this.anim}`, frame: 0, head: head.look, hands: hands.look };
      case 'walk': {
        const frame = Math.floor(this.animTime * walkFps) % walkFrames;
        const look = this.gaze < 0 ? '-up' : this.gaze > 0 ? '-down' : '';
        return { sprite: `${this.skin}.walk${look}`, frame, head: head.walk[frame] ?? 0, hands: hands.walk[frame] ?? hands.look };
      }
      default: {
        const frame = Math.floor(this.animTime * 2) % head.idle.length;
        return { sprite: `${this.skin}.idle`, frame, head: head.idle[frame] ?? 0, hands: hands.idle[frame] ?? hands.look };
      }
    }
  }
}
