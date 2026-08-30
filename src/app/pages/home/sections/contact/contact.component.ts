import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PROFILE } from '../../../../core/data/profile.data';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { SocialLinksComponent } from '../../../../shared/social-links/social-links.component';
import { PixelButtonComponent } from '../../../../shared/ui/pixel-button/pixel-button.component';
import { PixelIconComponent } from '../../../../shared/ui/pixel-icon/pixel-icon.component';
import { PixelPanelComponent } from '../../../../shared/ui/pixel-panel/pixel-panel.component';
import { SectionHeadingComponent } from '../../../../shared/ui/section-heading/section-heading.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [
    FormsModule,
    TranslatePipe,
    SocialLinksComponent,
    PixelButtonComponent,
    PixelIconComponent,
    PixelPanelComponent,
    SectionHeadingComponent
  ],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContactComponent {
  protected readonly profile = PROFILE;
  protected readonly i18n = inject(I18nService);

  protected readonly name = signal('');
  protected readonly message = signal('');

  private readonly mailtoHref = computed(() => {
    const subject = encodeURIComponent(`Portfolio contact from ${this.name() || 'visitor'}`);
    const body = encodeURIComponent(this.message());
    return `mailto:${this.profile.email}?subject=${subject}&body=${body}`;
  });

  protected sendMessage(): void {
    window.location.href = this.mailtoHref();
  }
}
