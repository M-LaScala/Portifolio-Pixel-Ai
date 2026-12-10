import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AchievementsService } from '../../core/achievements/achievements.service';
import { AudioService } from '../../core/audio/audio.service';
import { EQUIPPED, PROFILE, SkillName, yearsOfExperience } from '../../core/content/profile.content';
import { I18nService } from '../../core/i18n/i18n.service';
import { Lang } from '../../core/i18n/lang';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { WorldService } from '../../game/world/world.service';
import { PixelIcon } from '../../shared/pixel-icon';

/** "Treasure room": open the chest to loot the résumé (PDF, in Portuguese and English). */
@Component({
  selector: 'app-cv',
  imports: [GameWindow, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cv.html',
  styleUrl: './cv.css'
})
export class Cv {
  protected readonly i18n = inject(I18nService);
  protected readonly world = inject(WorldService);
  private readonly audio = inject(AudioService);
  private readonly achievements = inject(AchievementsService);

  protected readonly profile = PROFILE;
  protected readonly years = yearsOfExperience();
  protected readonly equipped = EQUIPPED;

  /** The visitor's language first. */
  protected scrolls(): Lang[] {
    return this.i18n.lang() === 'pt' ? ['pt', 'en'] : ['en', 'pt'];
  }

  protected open(): void {
    if (this.world.chestOpen()) return;
    this.world.chestOpen.set(true);
    this.audio.play('chest');
  }

  protected loot(): void {
    this.achievements.unlock('loot');
  }

  protected skillName(skill: SkillName): string {
    return typeof skill === 'string' ? skill : this.i18n.pick(skill);
  }
}
