import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ACHIEVEMENTS, AchievementsService } from '../core/achievements/achievements.service';
import { I18nService } from '../core/i18n/i18n.service';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { UiService } from '../core/ui/ui.service';
import { PixelIcon } from '../shared/pixel-icon';
import { PixelModal } from '../shared/pixel-modal';

@Component({
  selector: 'app-achievements-panel',
  imports: [PixelModal, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-pixel-modal [title]="'achievements.title' | t" icon="trophy" (closed)="ui.close()">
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
              <app-icon [name]="unlocked ? a.icon : 'icon.lock'" [scale]="3" />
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
        <button type="button" class="px-btn px-btn--paper px-btn--sm reset" (click)="achievements.reset()">
          {{ 'achievements.reset' | t }}
        </button>
      }
    </app-pixel-modal>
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
      margin-top: 14px;
    }
  `
})
export class AchievementsPanel {
  protected readonly ui = inject(UiService);
  protected readonly achievements = inject(AchievementsService);
  protected readonly d = inject(I18nService).dict;
  protected readonly list = ACHIEVEMENTS;
  protected readonly percent = computed(() => (this.achievements.count() / this.achievements.total) * 100);
}
