import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AtmosphereService } from '../../core/atmosphere/atmosphere.service';
import { SEASONS, Season } from '../../core/atmosphere/atmosphere.model';
import { SEASON_ICON } from '../../core/atmosphere/atmosphere-icons';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { SEASON_TOKENS } from '../../game/sprites/palettes';
import { SpriteRegistry } from '../../game/sprites/sprite-registry.service';
import { SpriteGroup } from '../../game/sprites/sprite.model';
import { GameWindow } from '../../layout/game-window';
import { PixelIcon } from '../../shared/pixel-icon';

const GROUPS: SpriteGroup[] = ['hero', 'landmark', 'prop', 'critter', 'tree', 'icon'];

/**
 * Developer/artist tool: every sprite rendered with each season's palette, exportable as PNG.
 * Redraw an exported PNG and register it in public/assets/sprites/overrides.json to replace it.
 */
@Component({
  selector: 'app-sprite-lab',
  imports: [GameWindow, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sprite-lab.html',
  styleUrl: './sprite-lab.css'
})
export class SpriteLab {
  protected readonly registry = inject(SpriteRegistry);
  protected readonly i18n = inject(I18nService);
  private readonly atmosphere = inject(AtmosphereService);

  protected readonly seasons = SEASONS;
  protected readonly seasonIcon = SEASON_ICON;
  protected readonly season = signal<Season>(this.atmosphere.season());
  protected readonly zoom = signal(3);
  protected readonly tokens = computed(() => Object.entries(SEASON_TOKENS[this.season()]));

  protected readonly groups = computed(() => {
    this.registry.version();
    const season = this.season();
    const all = this.registry.list();
    return GROUPS.map((group) => ({
      group,
      sprites: all
        .filter((def) => def.group === group)
        .map((def) => {
          const baked = this.registry.get(def.id, season);
          return {
            id: def.id,
            w: baked.w,
            h: baked.h,
            source: baked.source,
            frames: baked.frames.map((_, i) => this.registry.frameUrl(def.id, season, i))
          };
        })
    }));
  });

  protected exportPng(id: string, event: MouseEvent): void {
    const link = event.currentTarget as HTMLAnchorElement;
    link.href = this.registry.exportStrip(id, this.season());
    link.download = `${id}${this.season() === 'spring' ? '' : '@' + this.season()}.png`;
  }
}
