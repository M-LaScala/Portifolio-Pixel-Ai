import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { I18nService, TranslationKey } from '../../core/i18n/i18n.service';
import { CatchId } from '../../core/fishing/fishing.model';
import { PixelIcon } from '../../shared/pixel-icon';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { UiService } from '../../core/ui/ui.service';
import { SpriteRegistry } from '../sprites/sprite-registry.service';
import { LOCATIONS, LOCATION_ORDER, LocationId, VILLAGERS, VillagerId } from './layout';
import { WorldService } from './world.service';

const LABEL_KEY: Record<LocationId, TranslationKey> = {
  home: 'nav.home',
  about: 'nav.about',
  career: 'nav.career',
  projects: 'nav.projects',
  contact: 'nav.contact',
  cv: 'nav.cv',
  fishing: 'world.fishing'
};

/** Full-screen canvas with the living world, plus DOM name tags that follow the camera. */
@Component({
  selector: 'app-world-canvas',
  imports: [TranslatePipe, PixelIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <canvas #canvas class="world__canvas" role="img" [attr.aria-label]="'world.label' | t"></canvas>
    <div class="world__tags" aria-hidden="true">
      @for (tag of tags; track tag.id) {
        <span
          class="world__tag"
          [class.is-hover]="world.hovered() === tag.id"
          [class.is-here]="world.current() === tag.id"
          [class.is-prompted]="world.prompt() === tag.id || (tag.id === 'fishing' && !!world.fishing())"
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
        {{ (near === 'fishing' ? 'world.fish' : 'world.interact') | t }} · {{ (near === 'home' ? 'home.speaker' : labelKey(near)) | t }}
      </button>
    } @else if (world.thingPrompt(); as thing) {
      <button type="button" class="world__prompt" tabindex="-1" aria-hidden="true" (click)="world.useThing()">
        <kbd class="px-kbd">E</kbd>
        {{ 'world.interact' | t }} · {{ villagerName(thing) | t }}
      </button>
    }
    <!-- Always in the page, so screen readers announce every change; a bite interrupts. -->
    <p class="sr-only" role="status" [attr.aria-live]="world.fishing()?.phase === 'bite' ? 'assertive' : 'polite'">{{ fishText() }}</p>
    @if (world.fishing(); as f) {
      <!-- The fishing game: what to do now and the X that puts the rod away (the notebook is a settings
           tab). Presses go to the canvas. -->
      <!-- Waiting for a bite the bobber says it all: no panel at all (screen readers still hear the line
           above; Esc or A/D put the rod away). -->
      @if (f.phase !== 'cast' && f.phase !== 'wait') {
        <div class="fish" [class.is-bite]="f.phase === 'bite'">
          <button type="button" class="px-btn px-btn--icon px-btn--close px-btn--sm fish__close" (click)="world.stopFishing()" [attr.aria-label]="'fishing.hud.close' | t">
            <app-icon name="close" [scale]="2" />
          </button>
          <p class="fish__msg" aria-hidden="true">
            {{ fishText() }}
            @if (f.phase === 'caught' && f.first) {
              <span class="fish__new">{{ 'fishing.hud.new' | t }}</span>
            }
          </p>
          @if (f.phase === 'ready' || f.phase === 'bite' || f.phase === 'reel') {
            <p class="fish__how fish__how--keys" aria-hidden="true">
              <kbd class="px-kbd">E</kbd> <kbd class="px-kbd">{{ 'fishing.hud.space' | t }}</kbd> {{ 'fishing.hud.click' | t }}
            </p>
            <p class="fish__how fish__how--touch" aria-hidden="true">{{ 'fishing.hud.touch' | t }}</p>
          }
        </div>
      }
    }
    @if (world.speech(); as speech) {
      <p class="world__say" [style.--x]="villagerX(speech.id)" aria-live="polite">{{ speech.text }}</p>
    }
    <span class="world__tag world__tag--cat" [class.is-hover]="world.catHovered()" aria-hidden="true">{{ 'world.cat' | t }}</span>
    @if (ui.booted() && !world.talking()) {
      <!-- Matheus waiting for a chat. Pointer/touch shortcut only: keyboard users press 1 (Home). -->
      <button
        type="button"
        class="world__balloon"
        tabindex="-1"
        aria-hidden="true"
        [attr.title]="'home.talk' | t"
        (click)="world.talk()"
      >
        <i></i><i></i><i></i>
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
    /* Its prompt (or the fishing panel) already says the name: one label at a time. */
    .world__tag.world__tag.is-prompted {
      opacity: 0;
    }
    /* Michael Jackson's name tag follows him around the yard. */
    .world__tag--cat {
      left: var(--cat);
      top: calc(var(--gy) - 26 * var(--s) * 1px);
    }
    @media (hover: none) {
      .world__tag.world__tag--cat:not(.is-hover) {
        opacity: 0;
      }
    }
    /* The fishing game's panel, over the hero on the bridge (presses pass through to the canvas). */
    .fish {
      position: absolute;
      left: var(--hero);
      top: calc(var(--gy) - 52 * var(--s) * 1px);
      translate: -50% -100%;
      display: grid;
      justify-items: center;
      gap: 6px;
      width: max-content;
      max-width: min(400px, 92vw);
      padding: 8px 56px;
      text-align: center;
      color: var(--ink);
      background: var(--parchment);
      border: 2px solid var(--ink);
      box-shadow: 3px 3px 0 rgba(20, 14, 28, 0.55);
      pointer-events: none;
    }
    .fish__msg {
      margin: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-family: var(--font-display);
      font-size: var(--fs-caps);
      line-height: 1.6;
    }
    .fish.is-bite .fish__msg {
      color: var(--danger, #b0302a);
      animation: px-bob 0.3s steps(2) infinite;
    }
    .fish__new {
      padding: 2px 6px;
      color: var(--ink);
      background: var(--gold);
      border: 2px solid var(--ink);
    }
    .fish__how {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 0;
      font-size: var(--fs-sm);
      line-height: 1.6;
    }
    .fish__how--touch {
      display: none;
    }
    /* The same X as every window, in the panel's top-right corner (the side padding keeps the text clear of it). */
    .fish__close {
      position: absolute;
      top: 6px;
      right: 6px;
      pointer-events: auto;
    }
    /* Phones and tablets only: a touch laptop has a keyboard and a mouse too. */
    @media (hover: none) and (pointer: coarse) {
      .fish__how--keys {
        display: none;
      }
      .fish__how--touch {
        display: block;
      }
    }
    /* A villager's speech balloon, over their head. */
    .world__say {
      /* Anchor over the villager, but the balloon centre is clamped so it stays on screen;
         the tail keeps pointing at the speaker. */
      --ax: calc(var(--x) * var(--s) * 1px - var(--cam));
      --half: calc(min(120px, 35vw) + 8px);
      --cx: clamp(var(--half), var(--ax), calc(100vw - var(--half)));
      position: absolute;
      left: var(--cx);
      top: calc(var(--gy) - 30 * var(--s) * 1px);
      translate: -50% -100%;
      max-width: min(240px, 70vw);
      width: max-content;
      margin: 0;
      padding: 6px 10px;
      font-family: var(--font-body);
      font-size: var(--fs-sm);
      line-height: 1.35;
      color: var(--ink);
      background: var(--parchment);
      border: 2px solid var(--ink);
      box-shadow: inset 0 -3px 0 var(--parchment-3);
      pointer-events: none;
      animation: px-pop-in 240ms steps(4) both;
    }
    .world__say::after {
      content: '';
      position: absolute;
      left: clamp(8px, calc(50% + var(--ax) - var(--cx)), calc(100% - 8px));
      top: 100%;
      width: 8px;
      height: 4px;
      translate: -50% 0;
      background: var(--ink);
      box-shadow: 0 4px 0 -2px var(--ink);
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
    /* Matheus' "…" speech balloon: sits on top of his head (or hat, or umbrella) and follows him. */
    .world__balloon {
      position: absolute;
      left: var(--npc);
      top: var(--npc-top);
      translate: -50% calc(-100% - 10px);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      min-width: 36px;
      min-height: 26px;
      padding: 0 8px;
      background: var(--parchment);
      border: 2px solid var(--ink);
      box-shadow: inset 0 -3px 0 var(--parchment-3);
      cursor: pointer;
      animation: px-bob 1.2s steps(2) infinite;
    }
    .world__balloon::after {
      /* Tail: two pixel steps pointing down at him. */
      content: '';
      position: absolute;
      left: 50%;
      top: 100%;
      width: 8px;
      height: 4px;
      translate: -50% 0;
      background: var(--ink);
      box-shadow: 0 4px 0 -2px var(--ink);
    }
    .world__balloon i {
      width: 4px;
      height: 4px;
      background: var(--ink);
      animation: balloon-dot 1.2s steps(1) infinite;
    }
    .world__balloon i:nth-child(2) {
      animation-delay: 0.2s;
    }
    .world__balloon i:nth-child(3) {
      animation-delay: 0.4s;
    }
    .world__balloon:hover {
      background: var(--gold-light);
    }
    @keyframes balloon-dot {
      0% {
        opacity: 0.3;
      }
      30% {
        opacity: 1;
      }
      70% {
        opacity: 0.3;
      }
    }
  `
})
export class WorldCanvas {
  protected readonly world = inject(WorldService);
  protected readonly ui = inject(UiService);
  private readonly i18n = inject(I18nService);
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

  /** What the fishing panel says, also read out by screen readers. */
  protected fishText(): string {
    const f = this.world.fishing();
    if (!f) return '';
    const hud = (key: 'cast' | 'again' | 'wait' | 'nibble' | 'bite' | 'reel' | 'reelToggle' | 'caught') => `fishing.hud.${key}` as const;
    switch (f.phase) {
      case 'ready':
        return this.i18n.t(hud(f.again ? 'again' : 'cast'));
      case 'cast':
      case 'wait':
        return this.i18n.t(hud(f.nibble ? 'nibble' : 'wait'));
      case 'bite':
        return this.i18n.t(hud('bite'));
      case 'reel':
        return this.i18n.t(hud(this.world.toggleReel() ? 'reelToggle' : 'reel'));
      case 'caught':
        return this.i18n.t(hud('caught'), { name: this.i18n.t(this.itemName(f.catch!)) });
      case 'lost':
        return this.i18n.t(this.lostKey(f.reason));
    }
  }

  protected itemName(id: CatchId): TranslationKey {
    return `fishing.items.${id}.name`;
  }

  protected lostKey(reason: string | undefined): TranslationKey {
    return `fishing.hud.${(reason ?? 'missed') as 'early' | 'missed' | 'snapped' | 'slack'}`;
  }

  protected villagerName(id: VillagerId): TranslationKey {
    return `villagers.${id}.name`;
  }

  protected villagerX(id: VillagerId): number {
    return VILLAGERS.find((v) => v.id === id)?.x ?? 0;
  }
}
