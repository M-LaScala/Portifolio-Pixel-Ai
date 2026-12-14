import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AtmosphereService } from '../core/atmosphere/atmosphere.service';
import { SpriteRegistry } from '../game/sprites/sprite-registry.service';
import { iconSprite } from '../game/sprites/catalog';

/**
 * Renders any sprite from the library as a crisp <img> (icons, the hero, the chest...).
 * `name` is a sprite id, or an icon name from the art catalog (`'chest'` → `ART.icons.chest`).
 */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<img [src]="src()" [width]="size().w" [height]="size().h" [alt]="alt()" draggable="false" />`,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      line-height: 0;
    }
    img {
      image-rendering: pixelated;
      user-select: none;
    }
  `,
  host: { '[attr.aria-hidden]': 'alt() ? null : "true"' }
})
export class PixelIcon {
  private readonly sprites = inject(SpriteRegistry);
  private readonly atmosphere = inject(AtmosphereService);

  readonly name = input.required<string>();
  /** CSS pixels per sprite pixel. */
  readonly scale = input(2);
  /** Use the current season's palette (for seasonal sprites like trees). */
  readonly seasonal = input(false);
  readonly frame = input(0);
  readonly alt = input('');

  /** Icon names go through the art catalog, so an icon can be swapped everywhere at once. */
  private readonly id = computed(() => iconSprite(this.name()));

  protected readonly src = computed(() => {
    this.sprites.version();
    const season = this.seasonal() ? this.atmosphere.season() : 'spring';
    return this.sprites.frameUrl(this.id(), season, this.frame());
  });

  protected readonly size = computed(() => {
    const sprite = this.sprites.get(this.id(), 'spring');
    return { w: sprite.w * this.scale(), h: sprite.h * this.scale() };
  });
}
