import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

/** The fishing bridge past the village. A placeholder until the fishing mini game arrives. */
@Component({
  selector: 'app-fishing',
  imports: [GameWindow, PixelIcon, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-game-window [title]="'pages.fishing' | t" icon="gamepad">
      <div class="soon">
        <app-icon name="landmark.bridge" [scale]="2" [seasonal]="true" />
        <h2>{{ 'fishing.soon' | t }}</h2>
        <p>{{ 'fishing.text' | t }}</p>
        <!-- Like the window's X: back to the world, and the hero steps back onto the trail. -->
        <a class="px-btn px-btn--leaf" routerLink="/" [state]="stay">
          <app-icon name="map" [scale]="2" />
          {{ 'fishing.leave' | t }}
        </a>
      </div>
    </app-game-window>
  `,
  styles: `
    .soon {
      display: grid;
      justify-items: center;
      gap: 12px;
      padding: 12px 0;
      text-align: center;
    }
    h2 {
      font-family: var(--font-display);
      font-size: var(--fs-caps);
      line-height: 1.6;
    }
  `
})
export class Fishing {
  protected readonly stay = { stay: true };
}
