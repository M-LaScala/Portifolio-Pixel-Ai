import { Injectable, computed, inject, signal } from '@angular/core';
import { AudioService } from '../audio/audio.service';
import { localStore } from '../platform/storage';

export type AchievementId =
  | 'first-steps'
  | 'explorer'
  | 'weather-wizard'
  | 'four-seasons'
  | 'cat-friend'
  | 'splash'
  | 'polyglot'
  | 'loot'
  | 'stargazer'
  | 'messenger'
  | 'flat-earth'
  | 'konami'
  | 'first-catch'
  | 'angler'
  | 'river-legend'
  | 'full-notebook';

export interface AchievementDef {
  id: AchievementId;
  /** Icon name of the 16x16 badge, from the art catalog (`ART.icons`). */
  icon: string;
  /** Secret achievements hide their description until unlocked. */
  secret?: boolean;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'first-steps', icon: 'boot' },
  { id: 'explorer', icon: 'map' },
  { id: 'weather-wizard', icon: 'storm' },
  { id: 'four-seasons', icon: 'leaf' },
  { id: 'cat-friend', icon: 'heart' },
  { id: 'splash', icon: 'drop' },
  { id: 'polyglot', icon: 'globe' },
  { id: 'loot', icon: 'chest' },
  { id: 'stargazer', icon: 'star', secret: true },
  { id: 'messenger', icon: 'letter' },
  { id: 'flat-earth', icon: 'flat-earth', secret: true },
  { id: 'konami', icon: 'gamepad', secret: true },
  { id: 'first-catch', icon: 'fish' },
  { id: 'angler', icon: 'rod' },
  { id: 'river-legend', icon: 'crown', secret: true },
  { id: 'full-notebook', icon: 'notebook' }
];

export interface AchievementToast {
  key: number;
  def: AchievementDef;
}

const STORAGE_KEY = 'achievements';
/** Achievements the visitor has already seen in the list (drives the "new" dot on the settings gear). */
const SEEN_KEY = 'achievements-seen';

@Injectable({ providedIn: 'root' })
export class AchievementsService {
  private readonly audio = inject(AudioService);
  private toastKey = 0;

  readonly unlocked = signal<ReadonlySet<AchievementId>>(
    new Set(localStore.getJson<AchievementId[]>(STORAGE_KEY, []).filter((id) => ACHIEVEMENTS.some((a) => a.id === id)))
  );
  /** First visit with this feature: everything unlocked so far counts as seen. */
  private readonly seen = signal<ReadonlySet<AchievementId>>(new Set(localStore.getJson<AchievementId[]>(SEEN_KEY, [...this.unlocked()])));
  readonly toasts = signal<AchievementToast[]>([]);
  readonly count = computed(() => this.unlocked().size);
  /** Unlocked but not yet looked at in the list. */
  readonly hasNew = computed(() => [...this.unlocked()].some((id) => !this.seen().has(id)));
  readonly total = ACHIEVEMENTS.length;

  isUnlocked(id: AchievementId): boolean {
    return this.unlocked().has(id);
  }

  unlock(id: AchievementId): void {
    if (this.unlocked().has(id)) return;
    const next = new Set(this.unlocked()).add(id);
    this.unlocked.set(next);
    localStore.setJson(STORAGE_KEY, [...next]);

    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    const toast: AchievementToast = { key: ++this.toastKey, def };
    this.toasts.update((list) => [...list, toast]);
    this.audio.play('achievement');
    setTimeout(() => this.dismiss(toast.key), 4200);
  }

  markSeen(): void {
    if (!this.hasNew()) return;
    this.seen.set(new Set(this.unlocked()));
    localStore.setJson(SEEN_KEY, [...this.unlocked()]);
  }

  dismiss(key: number): void {
    this.toasts.update((list) => list.filter((t) => t.key !== key));
  }

  reset(): void {
    this.unlocked.set(new Set());
    localStore.setJson(STORAGE_KEY, []);
    this.seen.set(new Set());
    localStore.setJson(SEEN_KEY, []);
  }
}
