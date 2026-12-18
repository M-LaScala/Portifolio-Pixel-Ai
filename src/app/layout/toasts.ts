import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AchievementsService } from '../core/achievements/achievements.service';
import { I18nService } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { UiService } from '../core/ui/ui.service';
import { PixelIcon } from '../shared/pixel-icon';

/** "Achievement unlocked!" pop-ups. */
@Component({
  selector: 'app-toasts',
  imports: [PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stack" role="status" aria-live="polite">
      @for (toast of achievements.toasts(); track toast.key) {
        <button type="button" class="toast px-panel" (click)="open(toast.key)">
          <span class="badge"><app-icon [name]="toast.def.icon" [scale]="3" /></span>
          <span class="text">
            <small>{{ 'achievements.unlocked' | t }}</small>
            <strong>{{ d().achievements.items[toast.def.id].title }}</strong>
          </span>
        </button>
      }
    </div>
  `,
  styles: `
    /* Opposite the page panel (it docks on the right), so a toast never covers its title. */
    .stack {
      position: fixed;
      top: calc(var(--hud-h) + 10px);
      left: clamp(12px, 2vw, 28px);
      z-index: 70;
      display: grid;
      gap: 8px;
      pointer-events: none;
    }
    /* On narrow screens the panel spans the width: queue just above the hotbar instead. */
    @media (max-width: 899px) {
      .stack {
        top: auto;
        bottom: calc(var(--hotbar-h) + 10px);
        left: 50%;
        transform: translateX(-50%);
      }
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 260px;
      padding: 8px 16px 8px 8px;
      border: 0;
      font: inherit;
      cursor: pointer;
      text-align: left;
      pointer-events: auto;
      animation:
        px-pop-in 0.3s steps(4),
        glint 1.2s steps(6) 0.3s;
    }
    .badge {
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      background: var(--slate-solid);
      box-shadow:
        inset 0 0 0 2px var(--ink),
        inset 0 0 0 4px var(--gold-dark);
    }
    .text {
      display: grid;
      line-height: 1.25;
    }
    small {
      font-family: var(--font-display);
      font-size: var(--fs-caps);
      color: var(--berry-dark);
      text-transform: uppercase;
    }
    strong {
      font-size: var(--fs-md);
    }
    @keyframes glint {
      50% {
        filter: brightness(1.35);
      }
    }
  `
})
export class Toasts {
  protected readonly achievements = inject(AchievementsService);
  protected readonly d = inject(I18nService).dict;
  private readonly ui = inject(UiService);

  /** The toast leads to the full list (the achievements tab of the settings). */
  protected open(key: number): void {
    this.achievements.dismiss(key);
    this.ui.openSettings('achievements');
  }
}
