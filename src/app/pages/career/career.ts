import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AudioService } from '../../core/audio/audio.service';
import {
  HEADLINE_STATS,
  PROFILE,
  QUESTS,
  Quest,
  monthsBetween,
  yearsOfExperience
} from '../../core/content/profile.content';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

/**
 * The bronze statue: the professional journey engraved on its plaques, one step of the
 * pedestal per job, the current one on top. (The skill inventory lives in the cabin's character sheet.)
 */
@Component({
  selector: 'app-career',
  imports: [GameWindow, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './career.html',
  styleUrl: './career.css'
})
export class Career {
  protected readonly i18n = inject(I18nService);
  private readonly audio = inject(AudioService);

  protected readonly profile = PROFILE;
  protected readonly quests = QUESTS;
  protected readonly stats = HEADLINE_STATS;
  protected readonly years = yearsOfExperience();
  /** Quest whose objectives are expanded (the current one by default). */
  protected readonly open = signal<string | null>(QUESTS[0]?.objectives.length ? QUESTS[0].id : (QUESTS[1]?.id ?? null));

  protected toggle(id: string): void {
    this.open.update((current) => (current === id ? null : id));
    this.audio.play('click');
  }

  protected period(quest: Quest): string {
    const start = this.i18n.monthYear(quest.start);
    const end = quest.end ? this.i18n.monthYear(quest.end) : this.i18n.t('common.present');
    return `${start} – ${end}`;
  }

  protected duration(quest: Quest): string {
    const months = monthsBetween(quest.start, quest.end ?? new Date()) + 1;
    const y = Math.floor(months / 12);
    const m = months % 12;
    const parts: string[] = [];
    if (y) parts.push(this.i18n.t('common.yearsShort', { n: y }));
    if (m) parts.push(this.i18n.t('common.monthsShort', { n: m }));
    return parts.join(' ');
  }
}
