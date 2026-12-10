import { Injectable, signal } from '@angular/core';
import { sessionStore } from '../platform/storage';

export type Overlay = 'almanac' | 'achievements' | null;

/** Global UI state: which overlay is open and whether the boot screen was already shown this session. */
@Injectable({ providedIn: 'root' })
export class UiService {
  readonly overlay = signal<Overlay>(null);
  readonly booted = signal(sessionStore.get('booted') === '1');

  open(overlay: Exclude<Overlay, null>): void {
    this.overlay.set(overlay);
  }

  close(): void {
    this.overlay.set(null);
  }

  finishBoot(): void {
    this.booted.set(true);
    sessionStore.set('booted', '1');
  }
}
