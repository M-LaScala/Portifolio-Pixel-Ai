import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { AchievementsService } from '../core/achievements/achievements.service';
import { AudioService, VolumeChannel } from '../core/audio/audio.service';
import { TranslationKey } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { SettingsTab, UiService } from '../core/ui/ui.service';
import { SpriteRegistry } from '../game/sprites/sprite-registry.service';
import { WorldService } from '../game/world/world.service';
import { PixelIcon } from '../shared/pixel-icon';
import { PixelModal } from '../shared/pixel-modal';
import { AchievementsList } from './achievements-list';
import { FishingNotebook } from './fishing-notebook';
import { SpriteLab } from './sprite-lab/sprite-lab';

interface TabDef {
  id: SettingsTab;
  icon: string;
  label: TranslationKey;
}

const TABS: readonly TabDef[] = [
  { id: 'general', icon: 'gear', label: 'settings.tabs.general' },
  { id: 'achievements', icon: 'trophy', label: 'settings.tabs.achievements' },
  { id: 'fishing', icon: 'notebook', label: 'settings.tabs.fishing' },
  { id: 'sprites', icon: 'gamepad', label: 'settings.tabs.sprites' }
];

const CHANNELS: readonly { id: VolumeChannel; label: TranslationKey }[] = [
  { id: 'master', label: 'settings.volume.master' },
  { id: 'music', label: 'settings.volume.music' },
  { id: 'sfx', label: 'settings.volume.sfx' },
  { id: 'ambience', label: 'settings.volume.ambience' }
];

/** Settings, opened from the gear in the HUD: sound and accessibility, achievements, the fishing notebook, the Sprite Lab (in place). */
@Component({
  selector: 'app-settings',
  imports: [PixelModal, PixelIcon, TranslatePipe, AchievementsList, FishingNotebook, SpriteLab],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-pixel-modal [title]="'settings.title' | t" icon="gear" [fixed]="true" (closed)="ui.close()">
      <div class="tabs" role="tablist" [attr.aria-label]="'settings.title' | t" (keydown)="onTabKey($event)">
        @for (tab of tabs; track tab.id) {
          @let on = ui.settingsTab() === tab.id;
          <button
            type="button"
            role="tab"
            class="tab"
            [class.is-on]="on"
            [id]="'settings-tab-' + tab.id"
            [attr.aria-selected]="on"
            [attr.aria-controls]="'settings-panel-' + tab.id"
            [attr.tabindex]="on ? 0 : -1"
            [attr.aria-label]="tab.label | t"
            (click)="select(tab.id)"
          >
            <app-icon [name]="tab.icon" [scale]="2" />
            <span>{{ tab.label | t }}</span>
            @if (tab.id === 'achievements' && achievements.hasNew()) {
              <span class="dot" aria-hidden="true"></span>
            }
          </button>
        }
      </div>

      <div #panel class="panel" role="tabpanel" [id]="'settings-panel-' + ui.settingsTab()" [attr.aria-labelledby]="'settings-tab-' + ui.settingsTab()">
        @switch (ui.settingsTab()) {
          @case ('general') {
            <h3 class="px-heading">{{ 'settings.sound' | t }}</h3>
            <label class="toggle">
              <input type="checkbox" [checked]="audio.enabled()" (change)="setSound($any($event.target).checked)" />
              <span>{{ 'settings.soundOn' | t }}</span>
            </label>
            <div class="volumes" [class.is-muted]="!audio.enabled()">
              @for (ch of channels; track ch.id) {
                @let value = percent(ch.id);
                <label class="volume">
                  <span class="volume__name">{{ ch.label | t }}</span>
                  <input
                    class="px-range"
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    [value]="value"
                    [style.--fill]="value + '%'"
                    [attr.aria-valuetext]="value + '%'"
                    (input)="setVolume(ch.id, $any($event.target).value)"
                    (change)="preview()"
                  />
                  <span class="volume__value" aria-hidden="true">{{ value }}%</span>
                </label>
              }
            </div>
            @if (!audio.enabled()) {
              <p class="hint">{{ 'settings.soundOffHint' | t }}</p>
            }

            <h3 class="px-heading">{{ 'settings.access' | t }}</h3>
            <label class="toggle">
              <input type="checkbox" [checked]="world.reducedMotion()" (change)="world.setReducedMotion($any($event.target).checked)" />
              <span>{{ 'settings.motion' | t }}</span>
            </label>
            <p class="hint">{{ 'settings.motionHint' | t }}</p>
            <label class="toggle">
              <input type="checkbox" [checked]="world.toggleReel()" (change)="world.setToggleReel($any($event.target).checked)" />
              <span>{{ 'settings.toggleReel' | t }}</span>
            </label>
            <p class="hint">{{ 'settings.toggleReelHint' | t }}</p>
          }
          @case ('achievements') {
            <app-achievements-list />
          }
          @case ('fishing') {
            <app-fishing-notebook />
          }
          @case ('sprites') {
            <p class="lead">{{ 'settings.spritesLead' | t: { n: spriteCount } }}</p>
            <!-- The lab bakes every sprite in every season: loaded only when this tab opens. -->
            @defer (on immediate) {
              <app-sprite-lab />
            } @placeholder {
              <p class="hint">…</p>
            }
          }
        }
      </div>
    </app-pixel-modal>
  `,
  styles: `
    .tabs {
      flex: none;
      display: flex;
      gap: 6px;
      margin-bottom: 14px;
      border-bottom: var(--px) solid var(--parchment-3);
    }
    .tab {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 40px;
      padding: 6px 12px 8px;
      border: 0;
      background: var(--parchment-2);
      color: var(--ink-soft);
      font-family: var(--font-display);
      font-size: var(--fs-caps);
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: inset 0 0 0 var(--px) var(--parchment-3);
    }
    .tab:hover {
      color: var(--ink);
    }
    .tab.is-on {
      background: var(--parchment);
      color: var(--ink);
      box-shadow:
        inset 0 0 0 var(--px) var(--ink-soft),
        inset 0 calc(var(--px) * -2) 0 0 var(--gold);
    }
    .tab:focus-visible {
      outline: var(--px) solid var(--ink);
      outline-offset: 2px;
    }
    .dot {
      position: absolute;
      top: 4px;
      right: 4px;
      width: 8px;
      height: 8px;
      background: var(--gold);
      box-shadow: 0 0 0 2px var(--ink);
    }
    /* The window keeps one size for every tab; only the panel under the tabs scrolls. */
    .panel {
      flex: 1;
      min-height: 0;
      overflow: auto;
      overscroll-behavior: contain;
      /* Room for focus outlines inside the scroll box. */
      margin: 0 -6px;
      padding: 2px 6px 8px;
      display: grid;
      align-content: start;
      gap: 10px;
      justify-items: start;
    }
    .panel > * {
      justify-self: stretch;
    }
    .panel > .toggle,
    .panel > .px-btn {
      justify-self: start;
    }
    .px-heading {
      margin-top: 4px;
    }
    .toggle {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: var(--fs-sm);
      cursor: pointer;
    }
    /* Pixel checkbox: an empty outlined square when off, filled with a pixel tick when on. */
    .toggle input {
      appearance: none;
      flex: none;
      width: 18px;
      height: 18px;
      margin: 0;
      background: var(--parchment);
      box-shadow: inset 0 0 0 2px var(--ink);
      cursor: pointer;
    }
    .toggle input:checked {
      background:
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 9 9' shape-rendering='crispEdges'%3E%3Cpath fill='%23fff6d8' d='M6 2h1v1H6zM5 3h1v1H5zM4 4h1v1H4zM2 4h1v1H2zM3 5h1v1H3z'/%3E%3C/svg%3E")
          center / 100% 100% no-repeat,
        var(--leaf-dark);
    }
    .toggle input:focus-visible {
      outline: 2px solid var(--gold-dark, #b8860b);
      outline-offset: 2px;
    }
    .volumes {
      display: grid;
      gap: 6px;
    }
    .volumes.is-muted {
      opacity: 0.6;
    }
    .volume {
      display: grid;
      grid-template-columns: 9.5em 1fr 3.5em;
      align-items: center;
      gap: 12px;
      font-size: var(--fs-sm);
    }
    .volume__value {
      text-align: right;
      font-variant-numeric: tabular-nums;
      color: var(--ink-muted);
    }
    .hint {
      font-size: var(--fs-xs);
      color: var(--ink-muted);
    }
    .lead {
      font-size: var(--fs-sm);
      color: var(--ink-soft);
    }
    @media (max-width: 480px) {
      .tab span:not(.dot) {
        display: none;
      }
      .tab.is-on span:not(.dot) {
        display: inline;
      }
      .volume {
        grid-template-columns: 1fr 3.5em;
      }
      .volume__name {
        grid-column: 1 / -1;
      }
    }
  `
})
export class Settings {
  protected readonly ui = inject(UiService);
  protected readonly audio = inject(AudioService);
  protected readonly world = inject(WorldService);
  protected readonly achievements = inject(AchievementsService);
  protected readonly tabs = TABS;
  protected readonly channels = CHANNELS;
  protected readonly spriteCount = inject(SpriteRegistry).list().length;
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  protected select(tab: SettingsTab): void {
    if (this.ui.settingsTab() === tab) return;
    this.ui.settingsTab.set(tab);
    // One scroll box serves every tab: each tab opens at its top.
    this.panel().nativeElement.scrollTop = 0;
    this.audio.play('click');
  }

  /** Arrow keys, Home and End move between the tabs (WAI-ARIA tabs pattern). */
  protected onTabKey(event: KeyboardEvent): void {
    const index = TABS.findIndex((t) => t.id === this.ui.settingsTab());
    const next =
      event.key === 'ArrowRight' ? (index + 1) % TABS.length
      : event.key === 'ArrowLeft' ? (index - 1 + TABS.length) % TABS.length
      : event.key === 'Home' ? 0
      : event.key === 'End' ? TABS.length - 1
      : -1;
    if (next < 0) return;
    event.preventDefault();
    this.select(TABS[next].id);
    const list = event.currentTarget as HTMLElement;
    queueMicrotask(() => list.querySelector<HTMLElement>(`#settings-tab-${TABS[next].id}`)?.focus());
  }

  protected percent(channel: VolumeChannel): number {
    return Math.round(this.audio.volumes()[channel] * 100);
  }

  protected setVolume(channel: VolumeChannel, value: string): void {
    this.audio.setVolume(channel, Number(value) / 100);
  }

  /** A click when a slider is let go, so the new level can be heard. */
  protected preview(): void {
    this.audio.play('click');
  }

  protected setSound(on: boolean): void {
    if (on !== this.audio.enabled()) this.audio.toggle();
  }
}
