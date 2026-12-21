import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AtmosphereService } from '../../core/atmosphere/atmosphere.service';
import { CATCHES, CatchDef, canBite } from '../../core/fishing/fishing.model';
import { FishingService } from '../../core/fishing/fishing.service';
import { I18nService, TranslationKey } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { UiService } from '../../core/ui/ui.service';
import { WorldService } from '../../game/world/world.service';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

/**
 * The fishing notebook, the bridge's page: every catch, as a silhouette until it is caught, with
 * when it bites, and a way to the almanac to change that. "Go fishing" closes the page and hands the hero the rod.
 */
@Component({
  selector: 'app-fishing',
  imports: [GameWindow, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-game-window [title]="'pages.fishing' | t" icon="notebook">
      <div class="notebook">
        <p class="lead">{{ 'fishing.intro' | t }}</p>
        <p class="progress">
          <app-icon name="fish" [scale]="2" />
          {{ 'fishing.progress' | t: { n: notebook.found(), total: notebook.total } }}
        </p>
        <div class="weather">
          <p>{{ 'fishing.now' | t: { forecast: atmosphere.forecast() } }} {{ 'fishing.almanacHint' | t }}</p>
          <button type="button" class="px-btn" (click)="ui.open('almanac')">
            <app-icon name="calendar" [scale]="2" />
            {{ 'fishing.almanac' | t }}
          </button>
        </div>
        <ul class="grid">
          @for (item of items(); track item.def.id) {
            <li class="card" [class.is-unknown]="!item.count" [class.is-legend]="item.def.kind === 'legend'">
              <span class="art">
                <app-icon [name]="item.def.sprite" [scale]="3" [alt]="item.count ? (item.name | t) : ''" />
              </span>
              <strong class="name">{{ item.count ? (item.name | t) : ('fishing.unknown' | t) }}</strong>
              <span class="when">{{ item.when }}</span>
              @if (item.now) {
                <span class="now">{{ 'fishing.bitesNow' | t }}</span>
              }
              @if (item.count) {
                <span class="note">{{ item.note | t }}</span>
                <span class="count">{{ 'fishing.count' | t: { n: item.count } }}</span>
              }
            </li>
          }
        </ul>
        <button type="button" class="px-btn px-btn--leaf go" (click)="world.fish()">
          <app-icon name="rod" [scale]="2" />
          {{ 'fishing.go' | t }}
        </button>
      </div>
    </app-game-window>
  `,
  styles: `
    .notebook {
      display: grid;
      gap: 12px;
    }
    .lead {
      margin: 0;
    }
    .progress {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      font-family: var(--font-display);
      font-size: var(--fs-caps);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .card {
      display: grid;
      align-content: start;
      justify-items: center;
      gap: 4px;
      padding: 8px;
      text-align: center;
      background: rgba(255, 255, 255, 0.35);
      border: 2px solid var(--ink);
    }
    .card.is-legend:not(.is-unknown) {
      background: rgba(255, 211, 107, 0.45);
    }
    .art {
      display: grid;
      place-items: center;
      min-height: 60px;
    }
    .card.is-unknown .art {
      filter: brightness(0) opacity(0.3);
    }
    .name {
      font-family: var(--font-display);
      font-size: var(--fs-caps);
      line-height: 1.5;
    }
    .when,
    .count {
      font-size: var(--fs-sm);
      color: var(--ink-muted);
    }
    .weather {
      display: grid;
      justify-items: start;
      gap: 8px;
      padding: 10px 12px;
      font-size: var(--fs-sm);
      background: var(--parchment-2);
      border: 2px solid var(--ink);
    }
    .weather p {
      margin: 0;
    }
    .weather .px-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .now {
      padding: 1px 6px;
      font-size: var(--fs-xs);
      color: #fff6d8;
      background: var(--leaf-dark);
    }
    .note {
      font-size: var(--fs-sm);
    }
    .go {
      justify-self: center;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
  `
})
export class Fishing {
  protected readonly notebook = inject(FishingService);
  protected readonly world = inject(WorldService);
  protected readonly atmosphere = inject(AtmosphereService);
  protected readonly ui = inject(UiService);
  private readonly i18n = inject(I18nService);

  protected readonly items = computed(() => {
    const caught = this.notebook.caught();
    const atmosphere = this.atmosphere.current();
    this.i18n.lang();
    return CATCHES.map((def) => ({
      def,
      count: caught[def.id] ?? 0,
      name: `fishing.items.${def.id}.name` as TranslationKey,
      note: `fishing.items.${def.id}.note` as TranslationKey,
      when: this.when(def),
      now: canBite(def, atmosphere)
    }));
  });

  /** "Spring · Rain", "Night", or "Any time": when this catch bites. */
  private when(def: CatchDef): string {
    const parts = [
      ...(def.seasons ?? []).map((s) => this.i18n.t(`atmosphere.season.${s}`)),
      ...(def.times?.length === 3 && !def.times.includes('night') ? [this.i18n.t('fishing.daytime')] : (def.times ?? []).map((t) => this.i18n.t(`atmosphere.time.${t}`))),
      ...(def.weathers ?? []).map((w) => this.i18n.t(`atmosphere.weather.${w}`))
    ];
    return parts.length ? parts.join(' · ') : this.i18n.t('fishing.anytime');
  }
}
