import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

/** GitHub / LinkedIn / Email trio, reused in the hero, contact and footer. */
@Component({
  selector: 'app-social-links',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './social-links.component.html',
  styleUrl: './social-links.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SocialLinksComponent {
  readonly github = input.required<string>();
  readonly linkedin = input.required<string>();
  readonly email = input.required<string>();
}
