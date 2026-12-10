import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

@Component({
  selector: 'app-not-found',
  imports: [GameWindow, PixelIcon, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-game-window [title]="'pages.notFound' | t" icon="compass">
      <div class="lost">
        <app-icon name="landmark.cave" [scale]="2" [seasonal]="true" />
        <p class="lost__code">404</p>
        <h2>{{ 'notFound.title' | t }}</h2>
        <p>{{ 'notFound.text' | t }}</p>
        <a class="px-btn px-btn--leaf" routerLink="/">
          <app-icon name="map" [scale]="2" />
          {{ 'notFound.back' | t }}
        </a>
      </div>
    </app-game-window>
  `,
  styles: `
    .lost {
      display: grid;
      justify-items: center;
      gap: 12px;
      padding: 12px 0;
      text-align: center;
    }
    .lost__code {
      font-family: var(--font-display);
      font-size: 40px;
      color: var(--berry);
      text-shadow: 4px 4px 0 var(--ink);
    }
    h2 {
      font-family: var(--font-display);
      font-size: var(--fs-xs);
      line-height: 1.6;
    }
  `
})
export class NotFound {}
