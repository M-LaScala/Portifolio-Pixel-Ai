import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { SEASON_ICON, TIME_ICON, WEATHER_ICON } from '../core/atmosphere/atmosphere-icons';
import { AtmosphereService } from '../core/atmosphere/atmosphere.service';
import { AudioService } from '../core/audio/audio.service';
import { I18nService } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { UiService } from '../core/ui/ui.service';
import { WorldService } from '../game/world/world.service';
import { PixelIcon } from '../shared/pixel-icon';

/** "Generating world..." title screen, shown once per browser session. */
@Component({
  selector: 'app-boot-screen',
  imports: [PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-leaving]': 'leaving()',
    '(window:keydown)': 'onKey($event)',
    '(click)': 'start()'
  },
  template: `
    <div class="boot" role="dialog" aria-modal="true" aria-labelledby="boot-title">
      <p class="boot__kicker">{{ 'home.kicker' | t }}</p>
      <h1 class="boot__title" id="boot-title">
        <span>Matheus</span>
        <span>La Scala</span>
      </h1>
      <p class="boot__role">{{ 'meta.titleSuffix' | t }} · C# / .NET</p>

      <div class="boot__gen">
        <p class="boot__label">{{ 'boot.title' | t }}<span class="dots" aria-hidden="true">...</span></p>
        <div class="px-bar" aria-hidden="true"><span [style.width.%]="progress()"></span></div>
        <p class="boot__step">{{ stepText() }}</p>
      </div>

      <!-- Announce only the finished world, not every loading step (they tick every 320 ms). -->
      <p class="sr-only" aria-live="polite">
        @if (ready()) {
          {{ 'boot.forecast' | t }}: {{ atmosphere.forecast() }}
        }
      </p>

      @if (ready()) {
        <div class="boot__forecast">
          <p class="boot__label">{{ 'boot.forecast' | t }}</p>
          <div class="boot__icons">
            <app-icon [name]="seasonIcon()" [scale]="4" />
            <app-icon [name]="timeIcon()" [scale]="4" />
            <app-icon [name]="weatherIcon()" [scale]="4" />
          </div>
          <p class="boot__forecast-text">{{ atmosphere.forecast() }}</p>
        </div>
        <button #startBtn type="button" class="boot__start" (click)="start(); $event.stopPropagation()">
          <span class="touch">{{ 'boot.startTouch' | t }}</span>
          <span class="keys">{{ 'boot.start' | t }}</span>
        </button>
      } @else {
        <button #skipBtn type="button" class="boot__skip px-btn px-btn--slate px-btn--sm" (click)="skip(); $event.stopPropagation()">
          {{ 'boot.skip' | t }}
        </button>
      }
    </div>
  `,
  styleUrl: './boot-screen.css'
})
export class BootScreen {
  private readonly ui = inject(UiService);
  private readonly audio = inject(AudioService);
  private readonly world = inject(WorldService);
  private readonly i18n = inject(I18nService);
  protected readonly atmosphere = inject(AtmosphereService);

  protected readonly step = signal(0);
  protected readonly leaving = signal(false);
  private readonly steps = computed(() => this.i18n.dict().boot.steps);
  protected readonly ready = computed(() => this.step() >= this.steps().length);
  protected readonly progress = computed(() => Math.min(100, (this.step() / this.steps().length) * 100));
  protected readonly stepText = computed(() => this.steps()[Math.min(this.step(), this.steps().length - 1)]);
  protected readonly seasonIcon = computed(() => SEASON_ICON[this.atmosphere.season()]);
  protected readonly timeIcon = computed(() => TIME_ICON[this.atmosphere.time()]);
  protected readonly weatherIcon = computed(() => WEATHER_ICON[this.atmosphere.weather()]);
  private readonly skipBtn = viewChild<ElementRef<HTMLButtonElement>>('skipBtn');
  private readonly startBtn = viewChild<ElementRef<HTMLButtonElement>>('startBtn');

  constructor() {
    // The page behind is inert while this dialog is up (see App), so focus must live in here:
    // on "Skip" while the world generates, then on "Start" once it replaces Skip.
    effect(() => {
      const button = this.ready() ? this.startBtn() : this.skipBtn();
      button?.nativeElement.focus({ preventScroll: true });
    });

    const delay = this.world.reducedMotion() ? 120 : 320;
    const timer = setInterval(() => {
      this.step.update((s) => s + 1);
      this.audio.play('type');
      if (this.ready()) clearInterval(timer);
    }, delay);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key === 'Tab') return;
    if (!this.ready()) {
      if (event.key === 'Escape') this.skip();
      return;
    }
    event.preventDefault();
    this.start();
  }

  protected skip(): void {
    this.step.set(this.steps().length);
  }

  protected start(): void {
    if (!this.ready() || this.leaving()) return;
    this.audio.play('boot');
    this.leaving.set(true);
    setTimeout(() => this.ui.finishBoot(), this.world.reducedMotion() ? 0 : 450);
  }
}
