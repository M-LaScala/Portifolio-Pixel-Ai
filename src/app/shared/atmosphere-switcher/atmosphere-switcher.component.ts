import { ChangeDetectionStrategy, Component, HostListener, inject, signal } from '@angular/core';
import { AtmosphereService } from '../../core/atmosphere/atmosphere.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Season, TimeOfDay, WeatherEvent } from '../../core/atmosphere/atmosphere.types';
import { PixelIconComponent } from '../ui/pixel-icon/pixel-icon.component';
import { PixelPanelComponent } from '../ui/pixel-panel/pixel-panel.component';
import { PixelGlyphName } from '../ui/pixel-icon/pixel-icon.glyphs';

/**
 * Floating HUD-style control that lets the visitor override the automatically
 * rolled atmosphere, or hand control back to the randomizer.
 */
@Component({
  selector: 'app-atmosphere-switcher',
  standalone: true,
  imports: [TranslatePipe, PixelIconComponent, PixelPanelComponent],
  templateUrl: './atmosphere-switcher.component.html',
  styleUrl: './atmosphere-switcher.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AtmosphereSwitcherComponent {
  protected readonly atmosphere = inject(AtmosphereService);
  protected readonly i18n = inject(I18nService);

  protected readonly open = signal(false);

  protected readonly times: TimeOfDay[] = ['day', 'night'];
  protected readonly seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
  protected readonly weatherIcons: Record<WeatherEvent, PixelGlyphName> = {
    clear: 'check',
    sun: 'sun',
    rain: 'cloud',
    snow: 'snow',
    leaves: 'leaf'
  };

  toggle(): void {
    this.open.update((value) => !value);
  }

  close(): void {
    this.open.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.close();
  }
}
