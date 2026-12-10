import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SEASON_ICON, TIME_ICON, WEATHER_ICON } from '../core/atmosphere/atmosphere-icons';
import { SEASONS, TIMES, WEATHERS, Weather, isWeatherPossible } from '../core/atmosphere/atmosphere.model';
import { AtmosphereService } from '../core/atmosphere/atmosphere.service';
import { AudioService } from '../core/audio/audio.service';
import { I18nService } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { UiService } from '../core/ui/ui.service';
import { WorldService } from '../game/world/world.service';
import { PixelIcon } from '../shared/pixel-icon';
import { PixelModal } from '../shared/pixel-modal';

/** The weather almanac: lets the visitor play meteorologist (season, time of day, weather). */
@Component({
  selector: 'app-almanac',
  imports: [PixelModal, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-pixel-modal [title]="'almanac.title' | t" icon="calendar" (closed)="ui.close()">
      <p class="lead">{{ 'almanac.lead' | t }}</p>

      <h3 class="px-heading">{{ 'almanac.season' | t }}</h3>
      <div class="options options--4">
        @for (s of seasons; track s) {
          <button type="button" class="opt" [class.is-on]="atmosphere.season() === s" [attr.aria-pressed]="atmosphere.season() === s" (click)="pick(() => atmosphere.setSeason(s))">
            <app-icon [name]="seasonIcon[s]" [scale]="3" />
            <span>{{ d().atmosphere.season[s] }}</span>
          </button>
        }
      </div>

      <h3 class="px-heading">{{ 'almanac.time' | t }}</h3>
      <div class="options options--4">
        @for (t of times; track t) {
          <button type="button" class="opt" [class.is-on]="atmosphere.time() === t" [attr.aria-pressed]="atmosphere.time() === t" (click)="pick(() => atmosphere.setTime(t))">
            <app-icon [name]="timeIcon[t]" [scale]="3" />
            <span>{{ d().atmosphere.time[t] }}</span>
          </button>
        }
      </div>

      <h3 class="px-heading">{{ 'almanac.weather' | t }}</h3>
      <div class="options options--weather">
        @for (w of weathers; track w) {
          @let possible = canHave(w);
          <button
            type="button"
            class="opt"
            [class.is-on]="atmosphere.weather() === w"
            [attr.aria-pressed]="atmosphere.weather() === w"
            [disabled]="!possible"
            [attr.title]="possible ? null : ('almanac.incompatible' | t: { season: d().atmosphere.season[atmosphere.season()] })"
            (click)="pick(() => atmosphere.setWeather(w))"
          >
            <app-icon [name]="weatherIcon[w]" [scale]="3" />
            <span>{{ d().atmosphere.weather[w] }}</span>
          </button>
        }
      </div>

      <div class="actions">
        <button type="button" class="px-btn px-btn--leaf" (click)="pick(() => atmosphere.reroll())">
          <app-icon name="dice" [scale]="2" />
          {{ 'almanac.reroll' | t }}
        </button>
        <label class="toggle">
          <input type="checkbox" [checked]="world.reducedMotion()" (change)="world.setReducedMotion($any($event.target).checked)" />
          <span>{{ 'hud.motion' | t }}</span>
        </label>
      </div>
    </app-pixel-modal>
  `,
  styles: `
    .lead {
      margin-bottom: 16px;
      font-size: var(--fs-sm);
      color: var(--ink-soft);
    }
    .px-heading {
      margin-top: 6px;
    }
    .options {
      display: grid;
      gap: 8px;
      margin-bottom: 16px;
    }
    .options--4 {
      grid-template-columns: repeat(4, 1fr);
    }
    .options--weather {
      grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
    }
    .opt {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 10px 4px 8px;
      font-size: var(--fs-sm);
      line-height: 1.1;
      text-align: center;
      background: var(--parchment-2);
      border: 0;
      box-shadow:
        inset 0 0 0 var(--px) var(--ink-soft),
        inset 0 calc(var(--px) * -2) 0 0 var(--parchment-3);
      transition: transform var(--step-fast) steps(2);
    }
    .opt:hover:not([disabled]) {
      transform: translateY(-2px);
    }
    .opt.is-on {
      background: var(--gold);
      box-shadow:
        inset 0 0 0 var(--px) var(--ink),
        inset 0 calc(var(--px) * -2) 0 0 var(--gold-dark);
    }
    .opt[disabled] {
      opacity: 0.38;
      cursor: not-allowed;
      filter: grayscale(1);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 4px;
    }
    .toggle {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: var(--fs-sm);
      cursor: pointer;
    }
    .toggle input {
      width: 18px;
      height: 18px;
      accent-color: var(--leaf-dark);
    }
    @media (max-width: 480px) {
      .options--4 {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `
})
export class Almanac {
  protected readonly ui = inject(UiService);
  protected readonly atmosphere = inject(AtmosphereService);
  protected readonly world = inject(WorldService);
  private readonly audio = inject(AudioService);
  protected readonly d = inject(I18nService).dict;

  protected readonly seasons = SEASONS;
  protected readonly times = TIMES;
  protected readonly weathers = WEATHERS;
  protected readonly seasonIcon = SEASON_ICON;
  protected readonly timeIcon = TIME_ICON;
  protected readonly weatherIcon = WEATHER_ICON;

  protected canHave(weather: Weather): boolean {
    return isWeatherPossible(weather, this.atmosphere.season());
  }

  protected pick(action: () => void): void {
    action();
    this.audio.play('click');
  }
}
