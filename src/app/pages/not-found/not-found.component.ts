import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { PixelIconComponent } from '../../shared/ui/pixel-icon/pixel-icon.component';
import { PixelButtonComponent } from '../../shared/ui/pixel-button/pixel-button.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [TranslatePipe, PixelIconComponent, PixelButtonComponent],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotFoundComponent {}
