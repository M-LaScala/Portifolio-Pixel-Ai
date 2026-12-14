import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { IDENTITY } from '../core/content/identity.content';
import { AudioService } from '../core/audio/audio.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { UiService } from '../core/ui/ui.service';
import { WorldService } from '../game/world/world.service';

/** Ticks it takes the "generating" bar to fill; one more tick shows it full before the start prompt. */
const GEN_TICKS = 5;

/** "Generating world..." title screen, shown once per browser session. */
@Component({
  selector: 'app-boot-screen',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-leaving]': 'leaving()',
    '(window:keydown)': 'onKey($event)',
    '(click)': 'onClick()'
  },
  template: `
    <div #dialog class="boot" role="dialog" aria-modal="true" aria-labelledby="boot-title" tabindex="-1">
      <h1 class="boot__title" id="boot-title">
        <span>{{ identity.firstName }}</span>
        <span>{{ identity.lastName }}</span>
      </h1>
      <p class="boot__role">{{ 'meta.titleSuffix' | t }} · {{ identity.stackShort }}</p>

      <!-- One slot: "Generating world..." and its bar while it builds, then only the start prompt. -->
      <div class="boot__status">
        @if (ready()) {
          <button #startBtn type="button" class="boot__start" (click)="start(); $event.stopPropagation()">
            <span class="touch">{{ 'boot.startTouch' | t }}</span>
            <span class="keys">{{ 'boot.start' | t }}</span>
          </button>
        } @else {
          <div class="boot__gen">
            <p class="boot__label">{{ 'boot.title' | t }}<span class="dots" aria-hidden="true">...</span></p>
            <div class="px-bar" aria-hidden="true"><span [style.width.%]="progress()"></span></div>
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './boot-screen.css'
})
export class BootScreen {
  protected readonly identity = IDENTITY;
  private readonly ui = inject(UiService);
  private readonly audio = inject(AudioService);
  private readonly world = inject(WorldService);

  private readonly tick = signal(0);
  protected readonly leaving = signal(false);
  protected readonly ready = computed(() => this.tick() > GEN_TICKS);
  protected readonly progress = computed(() => Math.min(100, (this.tick() / GEN_TICKS) * 100));
  private readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');
  private readonly startBtn = viewChild<ElementRef<HTMLButtonElement>>('startBtn');

  constructor() {
    // The page behind is inert while this dialog is up (see App), so focus must live in here:
    // on the dialog itself while the world generates, then on "Start" once it shows up.
    effect(() => {
      const target = this.ready() ? this.startBtn() : this.dialog();
      target?.nativeElement.focus({ preventScroll: true });
    });

    const delay = this.world.reducedMotion() ? 120 : 320;
    const timer = setInterval(() => {
      if (this.ready()) {
        clearInterval(timer);
        return;
      }
      this.tick.update((t) => t + 1);
      if (!this.ready()) this.audio.play('type');
    }, delay);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Any key (or click) while generating jumps straight to the start prompt; the next one starts. */
  protected onKey(event: KeyboardEvent): void {
    // Leave Tab, browser shortcuts (Ctrl+R, Alt+Tab...) and function keys (F5, F12) alone.
    if (event.key === 'Tab' || event.ctrlKey || event.metaKey || event.altKey || /^F\d+$/.test(event.key)) return;
    event.preventDefault();
    if (this.ready()) this.start();
    else this.skip();
  }

  protected onClick(): void {
    if (this.ready()) this.start();
    else this.skip();
  }

  private skip(): void {
    this.tick.set(GEN_TICKS + 1);
  }

  protected start(): void {
    if (!this.ready() || this.leaving()) return;
    this.audio.play('boot');
    this.leaving.set(true);
    setTimeout(() => this.ui.finishBoot(), this.world.reducedMotion() ? 0 : 450);
  }
}
