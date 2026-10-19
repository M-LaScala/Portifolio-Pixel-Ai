import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { JOURNEY } from '../../../../core/data/journey.data';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { PixelIconComponent } from '../../../../shared/ui/pixel-icon/pixel-icon.component';
import { PixelPanelComponent } from '../../../../shared/ui/pixel-panel/pixel-panel.component';
import { SectionHeadingComponent } from '../../../../shared/ui/section-heading/section-heading.component';
import { TagChipComponent } from '../../../../shared/ui/tag-chip/tag-chip.component';

@Component({
  selector: 'app-journey',
  standalone: true,
  imports: [TranslatePipe, PixelIconComponent, PixelPanelComponent, SectionHeadingComponent, TagChipComponent],
  templateUrl: './journey.component.html',
  styleUrl: './journey.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JourneyComponent {
  protected readonly tracks = (['work', 'education'] as const).map(kind => ({
    kind,
    items: JOURNEY.filter(item => item.kind === kind).sort((a, b) => a.start.localeCompare(b.start))
  }));
  protected readonly i18n = inject(I18nService);
}
