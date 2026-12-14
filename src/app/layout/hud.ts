import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AchievementsService } from '../core/achievements/achievements.service';
import { AudioService } from '../core/audio/audio.service';
import { SEASON_ICON, TIME_ICON, WEATHER_ICON } from '../core/atmosphere/atmosphere-icons';
import { AtmosphereService } from '../core/atmosphere/atmosphere.service';
import { IDENTITY } from '../core/content/identity.content';
import { yearsOfExperience } from '../core/content/profile.content';
import { I18nService } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { UiService } from '../core/ui/ui.service';
import { WorldService } from '../game/world/world.service';
import { PixelIcon } from '../shared/pixel-icon';

/** Top bar: brand, the in-game calendar/forecast, a letter to write to Matheus, language and the settings gear. */
@Component({
  selector: 'app-hud',
  imports: [RouterLink, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="hud">
      <a class="brand" routerLink="/" [attr.aria-label]="'hud.home' | t" (click)="goHome($event)">
        <span class="brand__face"><app-icon name="matheus" [scale]="2" /></span>
        <span class="brand__text">
          <strong>{{ identity.name }}</strong>
          <small>{{ 'meta.titleSuffix' | t }}</small>
        </span>
      </a>

      <nav class="tools" aria-label="HUD">
        <button type="button" class="tool calendar" (click)="ui.open('almanac')" [attr.aria-label]="'hud.forecast' | t: { forecast: atmosphere.forecast() }">
          <span class="calendar__icons" aria-hidden="true">
            <app-icon [name]="seasonIcon()" [scale]="2" />
            <app-icon [name]="timeIcon()" [scale]="2" />
            <app-icon [name]="weatherIcon()" [scale]="2" />
          </span>
          <span class="calendar__text" aria-hidden="true">
            <strong>{{ 'hud.date' | t: { season: seasonName(), day: day } }}</strong>
            <small>{{ 'hud.year' | t: { year: year } }} · {{ weatherName() }}</small>
          </span>
        </button>
        <a class="tool" routerLink="/contact" [class.is-active]="world.location() === 'contact'" [attr.aria-current]="world.location() === 'contact' ? 'page' : null" [attr.aria-label]="'hud.contact' | t" [attr.title]="'hud.contact' | t" (click)="goContact($event)">
          <app-icon name="letter" [scale]="2" />
        </a>
        <button type="button" class="tool" (click)="toggleLang()" [attr.aria-label]="'hud.language' | t">
          <app-icon class="tool__globe" name="globe" [scale]="2" />
          <span class="tool__lang">{{ i18n.lang() === 'pt' ? 'PT' : 'EN' }}</span>
        </button>
        <button type="button" class="tool" (click)="ui.openSettings()" [attr.aria-label]="(achievements.hasNew() ? 'hud.settingsNew' : 'hud.settings') | t">
          <app-icon name="gear" [scale]="2" />
          @if (achievements.hasNew()) {
            <span class="tool__dot" aria-hidden="true"></span>
          }
        </button>
      </nav>
    </header>
  `,
  styleUrl: './hud.css'
})
export class Hud {
  protected readonly identity = IDENTITY;
  protected readonly ui = inject(UiService);
  protected readonly atmosphere = inject(AtmosphereService);
  protected readonly achievements = inject(AchievementsService);
  private readonly audio = inject(AudioService);
  protected readonly i18n = inject(I18nService);
  protected readonly world = inject(WorldService);

  /** Calendar day of the in-game season (1–28), derived from today's date. */
  protected readonly day = (() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86_400_000);
    return (dayOfYear % 28) + 1;
  })();
  /** The "year" is the current year of Matheus' career. */
  protected readonly year = yearsOfExperience() + 1;

  protected readonly seasonIcon = computed(() => SEASON_ICON[this.atmosphere.season()]);
  protected readonly timeIcon = computed(() => TIME_ICON[this.atmosphere.time()]);
  protected readonly weatherIcon = computed(() => WEATHER_ICON[this.atmosphere.weather()]);
  protected readonly seasonName = computed(() => this.i18n.dict().atmosphere.season[this.atmosphere.season()]);
  protected readonly weatherName = computed(() => this.i18n.dict().atmosphere.weather[this.atmosphere.weather()]);

  protected goHome(event: MouseEvent): void {
    // Already home: the router ignores the same URL, so walk to the fire and talk here.
    if (this.world.location() === 'home') {
      event.preventDefault();
      this.world.goTo('home');
    }
  }

  protected goContact(event: MouseEvent): void {
    this.audio.play('click');
    // Already at the mailbox: the router ignores the same URL, so walk back there here.
    if (this.world.location() === 'contact') {
      event.preventDefault();
      this.world.goTo('contact');
    }
  }

  protected toggleLang(): void {
    this.i18n.toggle();
    this.audio.play('click');
    this.achievements.unlock('polyglot');
  }
}
