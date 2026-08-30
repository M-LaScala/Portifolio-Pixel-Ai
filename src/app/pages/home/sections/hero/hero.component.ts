import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROFILE } from '../../../../core/data/profile.data';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { SceneBackdropComponent } from '../../../../shared/scene/scene-backdrop/scene-backdrop.component';
import { SocialLinksComponent } from '../../../../shared/social-links/social-links.component';
import { PixelButtonComponent } from '../../../../shared/ui/pixel-button/pixel-button.component';
import { TagChipComponent } from '../../../../shared/ui/tag-chip/tag-chip.component';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [TranslatePipe, SceneBackdropComponent, SocialLinksComponent, PixelButtonComponent, TagChipComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeroComponent {
  protected readonly profile = PROFILE;
  protected readonly i18n = inject(I18nService);
}
