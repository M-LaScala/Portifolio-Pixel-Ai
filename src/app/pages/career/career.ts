import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AudioService } from '../../core/audio/audio.service';
import {
  EQUIPPED,
  HEADLINE_STATS,
  QUESTS,
  Quest,
  SKILLS,
  SKILL_CATEGORY_ICON,
  SkillCategory,
  SkillName,
  monthsBetween,
  yearsOfExperience
} from '../../core/content/profile.content';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

type Tab = 'quests' | 'inventory';

/** "Quest log": work experience as quests and skills as an inventory. */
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

  protected readonly tab = signal<Tab>('quests');
  protected readonly quests = QUESTS;
  protected readonly equipped = EQUIPPED;
  protected readonly categories = Object.keys(SKILLS) as SkillCategory[];
  protected readonly skills = SKILLS;
  protected readonly categoryIcon = SKILL_CATEGORY_ICON;
  protected readonly stats = HEADLINE_STATS;
  protected readonly years = yearsOfExperience();
  /** Quest whose objectives are expanded (the current one by default). */
  protected readonly open = signal<string | null>(QUESTS[0]?.objectives.length ? QUESTS[0].id : (QUESTS[1]?.id ?? null));

  protected select(tab: Tab): void {
    if (this.tab() === tab) return;
    this.tab.set(tab);
    this.audio.play('click');
  }

  protected onTabKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next: Tab = this.tab() === 'quests' ? 'inventory' : 'quests';
    this.select(next);
    (document.getElementById(`tab-${next}`) as HTMLElement | null)?.focus();
  }

  protected toggle(id: string): void {
    this.open.update((current) => (current === id ? null : id));
    this.audio.play('click');
  }

  protected skillName(skill: SkillName): string {
    return typeof skill === 'string' ? skill : this.i18n.pick(skill);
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
