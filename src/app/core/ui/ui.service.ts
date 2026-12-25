import { Injectable, signal } from '@angular/core';
import { sessionStore } from '../platform/storage';

export type Overlay = 'almanac' | 'settings' | null;
export type SettingsTab = 'general' | 'achievements' | 'fishing' | 'sprites';

/** Global UI state: which overlay is open and whether the boot screen was already shown this session. */
@Injectable({ providedIn: 'root' })
export class UiService {
  readonly overlay = signal<Overlay>(null);
  readonly settingsTab = signal<SettingsTab>('general');
  readonly booted = signal(sessionStore.get('booted') === '1');

  open(overlay: Exclude<Overlay, null>): void {
    this.overlay.set(overlay);
  }

  openSettings(tab: SettingsTab = 'general'): void {
    this.settingsTab.set(tab);
    this.overlay.set('settings');
  }

  close(): void {
    this.overlay.set(null);
  }

  finishBoot(): void {
    this.booted.set(true);
    sessionStore.set('booted', '1');
  }
}
