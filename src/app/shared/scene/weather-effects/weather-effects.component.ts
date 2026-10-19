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
import { WeatherRenderer } from './weather-renderer';

/** Each sprite pixel is drawn as a 2x2 block on screen. */
const PIXEL_SCALE = 2;

/**
 * Full-viewport, pointer-events-none ambient layer. Draws the active weather (rain, snow,
 * falling leaves, sun glow) from sprite sheets on a canvas so it touches the whole interface.
 */
@Component({
  selector: 'app-weather-effects',
  standalone: true,
  templateUrl: './weather-effects.component.html',
  styleUrl: './weather-effects.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WeatherEffectsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) private readonly canvas!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly zone = inject(NgZone);
  private readonly atmosphere = inject(AtmosphereService);
  private readonly atlas = inject(SpriteAtlasService);

  private renderer?: WeatherRenderer;
  private stage?: PixelStage;

  constructor() {
    effect(() => {
      const current = this.atmosphere.current();
      if (!this.renderer) return;
      this.renderer.setAtmosphere(current);
      requestAnimationFrame(() => this.stage?.redraw());
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.renderer = new WeatherRenderer(this.atlas.sheets);
    this.renderer.setAtmosphere(this.atmosphere.current());
    this.stage = new PixelStage(this.canvas.nativeElement, PIXEL_SCALE, this.zone, this.renderer);
    this.stage.start();
    this.atlas.load().then(() => this.stage?.redraw());
  }

  ngOnDestroy(): void {
    this.stage?.destroy();
  }
}
