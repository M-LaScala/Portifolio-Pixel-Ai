import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { ACHIEVEMENTS, AchievementsService } from '../core/achievements/achievements.service';
import { FishingService } from '../core/fishing/fishing.service';
import { I18nService } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { PixelIcon } from '../shared/pixel-icon';
import { PixelModal } from '../shared/pixel-modal';

/** Progress and the full list of achievements (the "Achievements" tab of the settings). */
@Component({
  selector: 'app-achievements-list',
  imports: [PixelIcon, PixelModal, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="progress">
      <span>{{ 'achievements.progress' | t: { n: achievements.count(), total: achievements.total } }}</span>
      <div class="px-bar" role="progressbar" [attr.aria-valuenow]="achievements.count()" aria-valuemin="0" [attr.aria-valuemax]="achievements.total">
        <span [style.width.%]="percent()"></span>
      </div>
    </div>
    <ul class="list">
      @for (a of list; track a.id) {
        @let unlocked = achievements.unlocked().has(a.id);
        @let item = d().achievements.items[a.id];
        <li class="item" [class.is-locked]="!unlocked">
          <span class="badge">
            <app-icon [name]="unlocked ? a.icon : 'lock'" [scale]="3" />
          </span>
          <span class="text">
            <strong>{{ unlocked || !a.secret ? item.title : ('achievements.secret' | t) }}</strong>
            <small>{{ unlocked || !a.secret ? item.desc : '???' }}</small>
          </span>
          @if (unlocked) {
            <app-icon class="check" name="check" [scale]="2" />
          }
        </li>
      }
    </ul>
    @if (achievements.count() > 0) {
      <div class="reset">
        <button type="button" class="px-btn px-btn--paper px-btn--sm" (click)="confirming.set(true)">
          {{ 'achievements.reset' | t }}
        </button>
      </div>
    }
    @if (confirming()) {
      <app-pixel-modal [title]="'achievements.resetTitle' | t" icon="trophy" (closed)="confirming.set(false)">
        <p class="confirm__text">{{ 'achievements.resetConfirm' | t }}</p>
        <div class="confirm__actions">
          <button type="button" class="px-btn px-btn--paper px-btn--sm" (click)="confirming.set(false)">
            {{ 'common.cancel' | t }}
          </button>
          <button type="button" class="px-btn px-btn--sm confirm__yes" (click)="resetAll()">
            {{ 'common.confirm' | t }}
          </button>
        </div>
      </app-pixel-modal>
    }
  `,
  styles: `
    .progress {
      display: grid;
      gap: 8px;
      margin-bottom: 14px;
      font-size: var(--fs-sm);
    }
    .list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 10px;
      background: var(--parchment-2);
      box-shadow: inset 0 0 0 var(--px) var(--ink-soft);
    }
    .item.is-locked {
      opacity: 0.6;
    }
    .badge {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      flex: none;
      background: var(--slate-solid);
      box-shadow: inset 0 0 0 var(--px) var(--ink);
    }
    .is-locked .badge {
      filter: grayscale(1);
    }
    .text {
      display: grid;
      flex: 1;
      line-height: 1.2;
    }
    .text strong {
      font-size: var(--fs-sm);
    }
    .text small {
      font-size: var(--fs-xs);
      color: var(--ink-soft);
    }
    .reset {
      display: flex;
      justify-content: center;
      margin-top: 14px;
    }
    .confirm__text {
      margin-bottom: 16px;
      line-height: 1.4;
    }
    .confirm__actions {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .confirm__yes {
      background: var(--berry);
      color: #fff6dc;
    }
  `
})
export class AchievementsList {
  protected readonly achievements = inject(AchievementsService);
  private readonly fishing = inject(FishingService);
  protected readonly d = inject(I18nService).dict;
  protected readonly list = ACHIEVEMENTS;
  protected readonly percent = computed(() => (this.achievements.count() / this.achievements.total) * 100);
  /** The "reset progress?" confirmation is open. */
  protected readonly confirming = signal(false);

  protected resetAll(): void {
    this.achievements.reset();
    this.fishing.reset();
    this.confirming.set(false);
  }

  constructor() {
    // Looking at the list clears the "new" dot on the settings gear, also for one unlocked meanwhile.
    effect(() => {
      this.achievements.unlocked();
      untracked(() => this.achievements.markSeen());
    });
  }
}
