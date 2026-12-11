import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

/** The cave at the east end of the map. A placeholder until its mini game moves in. */
@Component({
  selector: 'app-cave',
  imports: [GameWindow, PixelIcon, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-game-window [title]="'pages.cave' | t" icon="gamepad">
      <div class="soon">
        <app-icon name="landmark.cave" [scale]="2" [seasonal]="true" />
        <h2>{{ 'cave.soon' | t }}</h2>
        <p>{{ 'cave.text' | t }}</p>
        <!-- Like the window's X: back to the world, and the hero walks out of the cave. -->
        <a class="px-btn px-btn--leaf" routerLink="/" [state]="stay">
          <app-icon name="map" [scale]="2" />
          {{ 'cave.leave' | t }}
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
export class Cave {
  protected readonly stay = { stay: true };
}
