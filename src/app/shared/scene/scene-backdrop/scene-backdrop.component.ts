import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  effect,
  inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AtmosphereService } from '../../../core/atmosphere/atmosphere.service';
import { PixelStage } from '../../../core/sprites/pixel-stage';
import { SpriteAtlasService } from '../../../core/sprites/sprite-atlas';
import { SceneRenderer } from './scene-renderer';

/** Each sprite pixel is drawn as a 2x2 block on screen. */
const PIXEL_SCALE = 2;

/**
 * Pixel-art hero scenery (sky, sun/moon, clouds, hills, trees, ground, critters) drawn on a
 * canvas from the sprite sheets in public/assets/sprites. It follows the current atmosphere.
 */
@Component({
  selector: 'app-scene-backdrop',
  standalone: true,
  templateUrl: './scene-backdrop.component.html',
  styleUrl: './scene-backdrop.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SceneBackdropComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) private readonly canvas!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly zone = inject(NgZone);
  private readonly atmosphere = inject(AtmosphereService);
  private readonly atlas = inject(SpriteAtlasService);

  private renderer?: SceneRenderer;
  private stage?: PixelStage;

  constructor() {
    effect(() => {
      const current = this.atmosphere.current();
      if (!this.renderer) return;
      this.renderer.setAtmosphere(current);
      // Waits a frame so the <html data-*> attributes (and their CSS variables) are already updated.
      requestAnimationFrame(() => this.stage?.redraw());
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.renderer = new SceneRenderer(this.atlas.sheets);
    this.renderer.setAtmosphere(this.atmosphere.current());
    this.stage = new PixelStage(this.canvas.nativeElement, PIXEL_SCALE, this.zone, this.renderer);
    this.stage.start();
    this.atlas.load().then(() => this.stage?.redraw());
  }

  ngOnDestroy(): void {
    this.stage?.destroy();
  }
}
