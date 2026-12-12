import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { WorldService } from '../game/world/world.service';
import { PixelIcon } from '../shared/pixel-icon';

let nextId = 0;

/**
 * The parchment "game window" that holds each page. On desktop it docks to the right of the world;
 * on phones/tablets it fills the screen between the HUD and the hotbar, and its grip folds it down to
 * the bottom half to see the map. It tells the world how much of the screen it covers,
 * so the camera keeps the hero and the landmark in view.
 */
@Component({
  selector: 'app-game-window',
  imports: [RouterLink, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section #panel class="window px-frame px-frame--wood" [class.is-expanded]="expanded()" [attr.aria-labelledby]="titleId">
      <header class="window__bar">
        <button type="button" class="window__grip" (click)="toggle()" [attr.aria-expanded]="expanded()" [attr.aria-label]="(expanded() ? 'common.collapsePanel' : 'common.expandPanel') | t">
          <span></span>
        </button>
        <span class="window__icon"><app-icon [name]="icon()" [scale]="2" /></span>
        <h1 class="window__title" [id]="titleId">{{ title() }}</h1>
        <!-- Back to the world, leaving the hero where they stand (see WorldService). -->
        <a class="px-btn px-btn--icon px-btn--close px-btn--sm" routerLink="/" [state]="stay" [attr.aria-label]="'common.close' | t">
          <app-icon name="close" [scale]="2" />
        </a>
      </header>
      <div class="window__body" id="main-content" tabindex="-1">
        <ng-content />
      </div>
    </section>
  `,
  styleUrl: './game-window.css'
})
export class GameWindow {
  readonly title = input.required<string>();
  readonly icon = input('scroll');

  protected readonly titleId = `window-title-${++nextId}`;
  protected readonly stay = { stay: true };
  /** Phones: open full height, since the content matters more there than the map. */
  protected readonly expanded = signal(true);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly world = inject(WorldService);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.panel().nativeElement;
      const report = () => {
        const rect = el.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const docked = rect.left > vw * 0.35;
        this.world.setInsets(docked ? { right: vw - rect.left + 8, bottom: 0 } : { right: 0, bottom: Math.max(0, vh - rect.top) });
      };
      const observer = new ResizeObserver(report);
      observer.observe(el);
      window.addEventListener('resize', report);
      el.addEventListener('animationend', report);
      el.addEventListener('transitionend', report);
      report();
      destroyRef.onDestroy(() => {
        observer.disconnect();
        window.removeEventListener('resize', report);
        this.world.setInsets({ right: 0, bottom: 0 });
      });
    });
  }

  protected toggle(): void {
    this.expanded.update((v) => !v);
  }
}
