import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROFILE } from '../../../../core/data/profile.data';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { PixelIconComponent } from '../../../../shared/ui/pixel-icon/pixel-icon.component';
import { PixelPanelComponent } from '../../../../shared/ui/pixel-panel/pixel-panel.component';
import { SectionHeadingComponent } from '../../../../shared/ui/section-heading/section-heading.component';
import { TagChipComponent } from '../../../../shared/ui/tag-chip/tag-chip.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [TranslatePipe, PixelIconComponent, PixelPanelComponent, SectionHeadingComponent, TagChipComponent],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AboutComponent {
  protected readonly profile = PROFILE;
  protected readonly i18n = inject(I18nService);
}
