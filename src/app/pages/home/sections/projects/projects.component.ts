import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROJECTS } from '../../../../core/data/projects.data';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { PixelButtonComponent } from '../../../../shared/ui/pixel-button/pixel-button.component';
import { SectionHeadingComponent } from '../../../../shared/ui/section-heading/section-heading.component';
import { TagChipComponent } from '../../../../shared/ui/tag-chip/tag-chip.component';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [TranslatePipe, PixelButtonComponent, SectionHeadingComponent, TagChipComponent],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProjectsComponent {
  protected readonly projects = PROJECTS;
  protected readonly i18n = inject(I18nService);
}
