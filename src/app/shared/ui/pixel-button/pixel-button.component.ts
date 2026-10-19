import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PixelIconComponent } from '../pixel-icon/pixel-icon.component';
import { PixelGlyphName } from '../pixel-icon/pixel-icon.glyphs';

/**
 * Retro "menu button" used for every call-to-action in the site. Renders as an
 * <a> when `href` is set (supports downloads/external links), otherwise a <button>.
 * Native click events still bubble to the host element, so `(click)` bindings
 * on `<app-pixel-button>` work without an explicit output.
 */
@Component({
  selector: 'app-pixel-button',
  standalone: true,
  imports: [PixelIconComponent, NgTemplateOutlet],
  templateUrl: './pixel-button.component.html',
  styleUrl: './pixel-button.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PixelButtonComponent {
  readonly href = input<string | undefined>(undefined);
  readonly external = input(false);
  readonly download = input<string | undefined>(undefined);
  readonly variant = input<'solid' | 'ghost'>('solid');
  readonly icon = input<PixelGlyphName | undefined>(undefined);
  readonly disabled = input(false);
  readonly submit = input(false);
}
