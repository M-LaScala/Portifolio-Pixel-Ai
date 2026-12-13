import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  CERTIFICATIONS,
  EQUIPPED,
  PROFILE,
  SKILLS,
  SKILL_CATEGORY_ICON,
  SkillCategory,
  SkillName,
  TRAINING,
  levelProgress,
  yearsOfExperience
} from '../../core/content/profile.content';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

const SPECIALTY_ICONS = ['gear', 'blueprint', 'database', 'rocket'];

/** "Character sheet" inside the cabin: bio, specialties, the skill inventory, education, certifications and languages. */
@Component({
  selector: 'app-about',
  imports: [GameWindow, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './about.html',
  styleUrl: './about.css'
})
export class About {
  protected readonly i18n = inject(I18nService);
  protected readonly profile = PROFILE;
  protected readonly training = TRAINING;
  protected readonly certifications = CERTIFICATIONS;
  protected readonly level = yearsOfExperience();
  protected readonly xp = Math.round(levelProgress() * 100);
  protected readonly specialtyIcons = SPECIALTY_ICONS;
  protected readonly equipped = EQUIPPED;
  /** The European language scale, lowest to highest. */
  protected readonly cefrSteps: readonly string[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  protected readonly categories = Object.keys(SKILLS) as SkillCategory[];
  protected readonly skills = SKILLS;
  protected readonly categoryIcon = SKILL_CATEGORY_ICON;

  protected skillName(skill: SkillName): string {
    return typeof skill === 'string' ? skill : this.i18n.pick(skill);
  }

  protected period(start: string, end: string): string {
    const a = this.i18n.monthYear(start);
    const b = this.i18n.monthYear(end);
    return a === b ? a : `${a} – ${b}`;
  }
}
