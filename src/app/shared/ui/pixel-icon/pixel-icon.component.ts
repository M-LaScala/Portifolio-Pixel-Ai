import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PIXEL_GLYPHS, PixelGlyphName, glyphToBoxShadow } from './pixel-icon.glyphs';

/**
 * Renders a tiny bitmap icon out of `box-shadow` pixels — no image assets needed.
 * Color follows `currentColor`, so it inherits the surrounding text/accent color.
 */
@Component({
  selector: 'app-pixel-icon',
  standalone: true,
  templateUrl: './pixel-icon.component.html',
  styleUrl: './pixel-icon.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.width]': 'boxSizePx()', '[style.height]': 'boxSizePx()' }
})
export class PixelIconComponent {
  readonly name = input.required<PixelGlyphName | string>();
  /** Size in pixels of a single "dot" in the bitmap grid. */
  readonly dot = input<number>(2);

  protected readonly glyph = computed(() => PIXEL_GLYPHS[this.name()] ?? PIXEL_GLYPHS['pin']);
  protected readonly boxShadow = computed(() => glyphToBoxShadow(this.glyph(), this.dot()));
  protected readonly boxSize = computed(() => (this.glyph()[0]?.length ?? 8) * this.dot());
  protected readonly boxSizePx = computed(() => `${this.boxSize()}px`);
}
