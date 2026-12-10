import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { TranslationKey } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { SpriteRegistry } from '../sprites/sprite-registry.service';
import { LOCATIONS, LOCATION_ORDER, LocationId } from './layout';
import { WorldService } from './world.service';

const LABEL_KEY: Record<LocationId, TranslationKey> = {
  home: 'nav.home',
  about: 'nav.about',
  career: 'nav.career',
  contact: 'nav.contact',
  cv: 'nav.cv'
};

/** Full-screen canvas with the living world, plus DOM name tags that follow the camera. */
@Component({
  selector: 'app-world-canvas',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <canvas #canvas class="world__canvas" aria-hidden="true"></canvas>
    <div class="world__tags" aria-hidden="true">
      @for (tag of tags; track tag.id) {
        <span
          class="world__tag"
          [class.is-hover]="world.hovered() === tag.id"
          [class.is-here]="world.location() === tag.id"
          [class.is-prompted]="world.prompt() === tag.id"
          [style.--x]="tag.x"
          [style.--h]="tag.h"
        >
          {{ tag.label | t }}
        </span>
      }
    </div>
    @if (world.prompt(); as near) {
      <!-- Pointer/touch shortcut only: keyboard users press E (and have the hotbar). -->
      <button type="button" class="world__prompt" tabindex="-1" aria-hidden="true" (click)="world.goTo(near)">
        <kbd class="px-kbd">E</kbd>
        {{ 'world.enter' | t }} · {{ labelKey(near) | t }}
      </button>
    }
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      overflow: hidden;
      z-index: 0;
      background: #0d0b14;
      --s: 3;
      --cam: 0px;
      --gy: 400px;
      --hero: 50vw;
    }
    .world__canvas {
      display: block;
      image-rendering: pixelated;
      image-rendering: crisp-edges;
      touch-action: manipulation;
    }
    .world__tags {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .world__tag {
      position: absolute;
      left: calc(var(--x) * var(--s) * 1px - var(--cam));
      top: calc(var(--gy) - (var(--h) + 14) * var(--s) * 1px);
      transform: translate(-50%, -100%) translateY(6px);
      padding: 4px 8px 5px;
      font-family: var(--font-display);
      font-size: var(--fs-caps);
      line-height: 1;
      color: var(--slate-text);
      background: rgba(20, 14, 28, 0.82);
      border: 2px solid var(--slate-solid);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
      white-space: nowrap;
      opacity: 0;
      transition:
        opacity 0.15s steps(3),
        transform 0.15s steps(3);
    }
    .world__tag.is-hover {
      opacity: 1;
      transform: translate(-50%, -100%);
      color: var(--gold);
    }
    @media (hover: none) {
      .world__tag:not(.is-here) {
        opacity: 0.9;
        transform: translate(-50%, -100%);
      }
    }
    .world__tag.is-prompted {
      opacity: 0;
    }
    .world__prompt {
      position: absolute;
      left: var(--hero);
      top: calc(var(--gy) - 44 * var(--s) * 1px);
      /* 'translate' (not transform) so the bob animation does not undo the centring. */
      translate: -50% -100%;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px;
      font-family: var(--font-display);
      font-size: var(--fs-caps);
      color: var(--slate-text);
      background: rgba(20, 14, 28, 0.85);
      border: 2px solid var(--slate-solid);
      white-space: nowrap;
      cursor: pointer;
      animation: px-bob 1.2s steps(2) infinite;
    }
    .world__prompt:hover {
      color: var(--gold);
    }
    @media (hover: none) {
      .world__prompt kbd {
        display: none;
      }
    }
  `
})
export class WorldCanvas {
  protected readonly world = inject(WorldService);
  private readonly sprites = inject(SpriteRegistry);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly tags = LOCATION_ORDER.map((id) => ({
    id,
    x: LOCATIONS[id].x,
    h: this.sprites.get(LOCATIONS[id].sprite, 'spring').h,
    label: LABEL_KEY[id]
  }));

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.world.attach(this.canvas().nativeElement, this.host.nativeElement, destroyRef);
    });
  }

  protected labelKey(id: LocationId): TranslationKey {
    return LABEL_KEY[id];
  }
}
