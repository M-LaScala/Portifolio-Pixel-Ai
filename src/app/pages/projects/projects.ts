import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROJECTS } from '../../core/content/profile.content';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

/** The quest board: side projects pinned up as quest notes, each with its stack and links. */
@Component({
  selector: 'app-projects',
  imports: [GameWindow, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class Projects {
  protected readonly i18n = inject(I18nService);
  protected readonly projects = PROJECTS;
}
