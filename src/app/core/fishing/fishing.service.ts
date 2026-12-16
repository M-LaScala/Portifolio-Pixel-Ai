import { Injectable, computed, inject, signal } from '@angular/core';
import { AchievementsService } from '../achievements/achievements.service';
import { localStore } from '../platform/storage';
import { CATCHES, CATCH_COUNT, CatchId, catchDef } from './fishing.model';

const STORAGE_KEY = 'fishing';
/** Catches for the "dedicated angler" achievement. */
const ANGLER_GOAL = 10;

interface Notebook {
  /** How many of each have been caught. */
  caught: Partial<Record<CatchId, number>>;
}

/** The fishing notebook: what has been caught (saved in the browser) and the fishing achievements. */
@Injectable({ providedIn: 'root' })
export class FishingService {
  private readonly achievements = inject(AchievementsService);

  readonly caught = signal<Partial<Record<CatchId, number>>>(this.load());
  /** Different catches in the notebook. */
  readonly found = computed(() => CATCHES.filter((def) => (this.caught()[def.id] ?? 0) > 0).length);
  readonly total = CATCH_COUNT;
  /** Everything caught, all kinds together. */
  readonly catches = computed(() => Object.values(this.caught()).reduce((sum, n) => sum + (n ?? 0), 0));

  count(id: CatchId): number {
    return this.caught()[id] ?? 0;
  }

  /** Writes a catch in the notebook. Returns true the first time this one is caught. */
  record(id: CatchId): boolean {
    const first = !this.count(id);
    const next = { ...this.caught(), [id]: this.count(id) + 1 };
    this.caught.set(next);
    localStore.setJson(STORAGE_KEY, { caught: next } satisfies Notebook);

    this.achievements.unlock('first-catch');
    if (this.catches() >= ANGLER_GOAL) this.achievements.unlock('angler');
    if (catchDef(id).kind === 'legend') this.achievements.unlock('river-legend');
    if (this.found() === CATCH_COUNT) this.achievements.unlock('full-notebook');
    return first;
  }

  reset(): void {
    this.caught.set({});
    localStore.setJson(STORAGE_KEY, { caught: {} } satisfies Notebook);
  }

  private load(): Partial<Record<CatchId, number>> {
    const saved = localStore.getJson<Notebook>(STORAGE_KEY, { caught: {} }).caught ?? {};
    const valid: Partial<Record<CatchId, number>> = {};
    for (const def of CATCHES) {
      const n = Number(saved[def.id]);
      if (n > 0) valid[def.id] = Math.floor(n);
    }
    return valid;
  }
}
