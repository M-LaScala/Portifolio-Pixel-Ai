/**
 * The player character's movement and animation state. Rendering lives in the engine; this class
 * only decides where the hero is and which frame to show.
 */

export const WALK_SPEED = 48;
export const RUN_SPEED = 96;
const GRAVITY = 420;
const JUMP_VELOCITY = -128;

/** Rows the head moves down in each frame (keeps the winter hat glued to the head). */
const HEAD_OFFSET = { idle: [0, 1], walk: [1, 0, 1, 0], jump: [0] } as const;

export interface HeroInput {
  left: boolean;
  right: boolean;
  run: boolean;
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
  readonly input: HeroInput = { left: false, right: false, run: false };
  /** Distance moved because of the player (feeds the "first steps" achievement). */
  playerDistance = 0;

  private animTime = 0;
  private stepTime = 0;
  private moveDir: 1 | -1 = 1;

  /** `skin` is the sprite prefix: 'hero' for the player, 'npc' for Matheus (same body, same frames). */
  constructor(
    x: number,
    readonly skin: 'hero' | 'npc' = 'hero'
  ) {
    this.x = x;
  }

  get onGround(): boolean {
    return this.y >= 0 && this.vy >= 0;
  }

  get anim(): 'idle' | 'walk' | 'jump' {
    if (!this.onGround) return 'jump';
    return this.speed > 1 ? 'walk' : 'idle';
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
        this.x = this.target;
        this.target = null;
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

  frame(): { sprite: string; frame: number; head: number } {
    switch (this.anim) {
      case 'jump':
        return { sprite: `${this.skin}.jump`, frame: 0, head: HEAD_OFFSET.jump[0] };
      case 'walk': {
        const frame = Math.floor(this.animTime * 9) % 4;
        return { sprite: `${this.skin}.walk`, frame, head: HEAD_OFFSET.walk[frame] };
      }
      default: {
        const frame = Math.floor(this.animTime * 2) % 2;
        return { sprite: `${this.skin}.idle`, frame, head: HEAD_OFFSET.idle[frame] };
      }
    }
  }
}
