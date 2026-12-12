import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AudioService } from '../core/audio/audio.service';
import { TranslationKey } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { UiService } from '../core/ui/ui.service';
import { LOCATIONS, LocationId } from '../game/world/layout';
import { WorldService } from '../game/world/world.service';
import { PixelIcon } from '../shared/pixel-icon';

interface Slot {
  id: LocationId;
  key: string;
  icon: string;
  label: TranslationKey;
  link: string;
}

const SLOTS: Slot[] = [
  { id: 'home', key: '1', icon: 'campfire', label: 'nav.home', link: '/' },
  { id: 'about', key: '2', icon: 'matheus', label: 'nav.about', link: '/' + LOCATIONS.about.route },
  { id: 'career', key: '3', icon: 'statue', label: 'nav.career', link: '/' + LOCATIONS.career.route },
  { id: 'projects', key: '4', icon: 'sword', label: 'nav.projects', link: '/' + LOCATIONS.projects.route },
  { id: 'cv', key: '5', icon: 'chest', label: 'nav.cv', link: '/' + LOCATIONS.cv.route }
];

/**
 * Main navigation, styled as a game hotbar: the chapters of the story, west to east.
 * Number keys 1–5 jump between slots. The mailbox (contact) is not a chapter: it lives on the map and in the HUD.
 */
@Component({
  selector: 'app-hotbar',
  imports: [RouterLink, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:keydown)': 'onKey($event)' },
  template: `
    <nav class="hotbar" [attr.aria-label]="'nav.main' | t">
      <ul>
        @for (slot of slots; track slot.id) {
          @let active = world.location() === slot.id;
          <li>
            <a
              class="slot"
              [class.is-active]="active"
              [routerLink]="slot.link"
              [attr.aria-current]="active ? 'page' : null"
              [attr.aria-label]="slot.label | t"
              [attr.title]="('nav.shortcut' | t: { key: slot.key })"
              (mouseenter)="audio.play('hover')"
              (click)="select(slot, $event)"
            >
              <span class="slot__key" aria-hidden="true">{{ slot.key }}</span>
              <app-icon [name]="slot.icon" [scale]="3" />
              <span class="slot__label">{{ slot.label | t }}</span>
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
  styleUrl: './hotbar.css'
})
export class Hotbar {
  protected readonly world = inject(WorldService);
  protected readonly audio = inject(AudioService);
  private readonly ui = inject(UiService);
  protected readonly slots = SLOTS;

  protected select(slot: Slot, event: MouseEvent): void {
    this.audio.play('click');
    // The page that is already open: the router ignores the same URL, so walk back there here.
    if (slot.id === this.world.location()) {
      event.preventDefault();
      this.world.goTo(slot.id);
    }
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey || this.ui.overlay()) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable]')) return;
    const slot = SLOTS.find((s) => s.key === event.key);
    if (!slot) return;
    event.preventDefault();
    this.audio.play('click');
    this.world.goTo(slot.id);
  }
}
