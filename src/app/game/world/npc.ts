import { clamp } from '../engine/random';
import { Hero, HeroEvents, WALK_SPEED } from './hero';
import { LOCATIONS, WORLD_WIDTH } from './layout';
import { ART } from '../sprites/catalog';

/** Where Matheus hangs out: just past the campfire, facing it (and the player, who arrives from the left). */
export const NPC_HOME_X = LOCATIONS.home.x + 34;

/** He strolls anywhere between these, never into the decorated edges of the map. */
const MIN_X = 40;
const MAX_X = WORLD_WIDTH - 40;
/** A calm stroll: he never runs, not even when called for a chat. */
const STROLL = WALK_SPEED * 0.75;
/** Places worth a visit: beside each landmark. */
const SPOTS = [
  LOCATIONS.about.x + 34,
  LOCATIONS.career.x - 36,
  LOCATIONS.career.x + 40,
  LOCATIONS.contact.x + 28,
  LOCATIONS.cv.x - 34,
  (LOCATIONS.about.x + LOCATIONS.career.x) / 2
];
/** Matheus makes no footstep sounds or dust: the player's feet are the only ones you hear. */
const QUIET: HeroEvents = { step: () => undefined, land: () => undefined, arrived: () => undefined };

/**
 * Matheus' wandering. Most of the time he stays by the fire; now and then he takes a stroll to one
 * of the landmarks, waits there a bit and comes back. Called for a chat, he walks back to the fire.
 * With reduced motion he simply stays by the fire.
 */
export class Npc {
  readonly body = new Hero(NPC_HOME_X, ART.characters.matheus);
  /** Seconds to stay put before deciding where to go next. */
  private wait = 9;
  private talking = false;

  constructor(private readonly random: () => number = Math.random) {
    this.body.facing = -1;
  }

  private get atHome(): boolean {
    return Math.abs(this.body.x - NPC_HOME_X) < 30;
  }

  setTalking(talking: boolean): void {
    if (talking === this.talking) return;
    this.talking = talking;
    if (talking) this.goHome();
    else this.wait = 5 + this.random() * 5;
  }

  update(dt: number, playerX: number, reduced: boolean): void {
    const body = this.body;
    const idle = body.target === null;
    if (idle && (this.talking || reduced)) {
      if (!this.atHome) this.goHome();
    } else if (idle) {
      this.wait -= dt;
      if (this.wait <= 0) this.plan();
    }
    body.update(dt, MIN_X, MAX_X, QUIET);

    // Standing still with the player close by: look at them.
    const dx = playerX - body.x;
    if (body.target === null && body.speed < 1 && Math.abs(dx) < 80 && Math.abs(dx) > 3) body.facing = dx < 0 ? -1 : 1;
  }

  private goHome(): void {
    this.body.travelTo(NPC_HOME_X, STROLL, -1);
  }

  private plan(): void {
    const roll = this.random();
    if (this.atHome && roll < 0.45) {
      // A stroll to somewhere on the map, then a pause there.
      const spot = SPOTS[Math.floor(this.random() * SPOTS.length)];
      this.body.travelTo(clamp(spot + (this.random() - 0.5) * 30, MIN_X, MAX_X), STROLL);
      this.wait = 4 + this.random() * 5;
    } else if (this.atHome) {
      // A few steps around the fire.
      this.body.travelTo(NPC_HOME_X + (this.random() - 0.5) * 24, STROLL * 0.7, -1);
      this.wait = 7 + this.random() * 8;
    } else if (roll < 0.3) {
      // One more stop before heading back.
      const spot = SPOTS[Math.floor(this.random() * SPOTS.length)];
      this.body.travelTo(clamp(spot, MIN_X, MAX_X), STROLL);
      this.wait = 3 + this.random() * 4;
    } else {
      this.goHome();
      this.wait = 8 + this.random() * 8;
    }
  }
}
