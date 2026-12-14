import { ChangeDetectionStrategy, Component, effect, inject, isDevMode } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AtmosphereService } from './core/atmosphere/atmosphere.service';
import { TranslatePipe } from './core/i18n/translate.pipe';
import { UiService } from './core/ui/ui.service';
import { WorldCanvas } from './game/world/world-canvas';
import { WorldService } from './game/world/world.service';
import { Almanac } from './layout/almanac';
import { BootScreen } from './layout/boot-screen';
import { Hotbar } from './layout/hotbar';
import { Hud } from './layout/hud';
import { Settings } from './layout/settings';
import { Toasts } from './layout/toasts';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TranslatePipe, WorldCanvas, Hud, Hotbar, Toasts, Almanac, Settings, BootScreen],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:keydown.escape)': 'onEscape($event)' },
  template: `
    <!-- While the boot screen (a modal dialog) is up, the page behind it is inert: no focus, no screen reader. -->
    @let behind = ui.booted() ? null : '';
    <a class="skip-link" href="#main-content" [attr.inert]="behind">{{ 'nav.skip' | t }}</a>
    <app-world-canvas [attr.inert]="behind" />
    <app-hud [attr.inert]="behind" />
    <main class="stage" [attr.inert]="behind">
      <router-outlet />
    </main>
    <app-hotbar [attr.inert]="behind" />
    <app-toasts />
    @switch (ui.overlay()) {
      @case ('almanac') {
        <app-almanac />
      }
      @case ('settings') {
        <app-settings />
      }
    }
    @if (!ui.booted()) {
      <app-boot-screen />
    }
  `,
  styles: `
    .stage {
      position: relative;
      z-index: 20;
    }
  `
})
export class App {
  protected readonly ui = inject(UiService);
  private readonly world = inject(WorldService);

  constructor() {
    // The hero only listens to the keyboard when no overlay is covering the world.
    effect(() => this.world.keyboard.set(this.ui.booted() && this.ui.overlay() === null));

    // A click leaves no focus behind on a button or link (HUD, hotbar, prompts, windows): otherwise
    // Space would press it again instead of jumping, and a number key would show two hotbar slots
    // selected. Keyboard users (Tab) keep their focus; modals keep theirs for the focus trap.
    let pointer = false;
    document.addEventListener('pointerdown', () => (pointer = true), true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') pointer = false;
    }, true);
    document.addEventListener('focusin', (e) => {
      const el = e.target as HTMLElement | null;
      if (pointer && el?.matches('button, a') && !el.closest('[role="dialog"]')) el.blur();
    }, true);

    // Dev-only console helper, e.g. __portfolio.atmosphere.setSeason('winter')
    if (isDevMode()) {
      (window as unknown as Record<string, unknown>)['__portfolio'] = { atmosphere: inject(AtmosphereService), world: this.world };
    }
  }

  /** Esc closes the conversation with Matheus, or else the open page window. The hero stays put. */
  protected onEscape(event: Event): void {
    // The boot screen and the modals (almanac, settings) handle their own Esc.
    if (!this.ui.booted() || this.ui.overlay()) return;
    // Never throw away a half-written letter.
    if ((event.target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable]')) return;
    if (this.world.talking()) {
      this.world.endTalk();
    } else {
      const here = this.world.location();
      if (!here || here === 'home') return;
      this.world.closeWindow();
    }
    event.preventDefault();
  }
}
