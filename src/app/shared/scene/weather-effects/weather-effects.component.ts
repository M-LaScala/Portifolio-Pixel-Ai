import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AtmosphereService } from '../../../core/atmosphere/atmosphere.service';

interface RainDrop {
  id: number;
  left: number;
  duration: number;
  delay: number;
}

interface SnowFlake {
  id: number;
  left: number;
  duration: number;
  delay: number;
  size: number;
  drift: number;
}

interface FallingLeaf {
  id: number;
  left: number;
  duration: number;
  delay: number;
  drift: number;
  variant: number;
}

/**
 * Full-viewport, pointer-events-none ambient layer. Renders the particles for
 * the active weather event so it touches the whole interface, not just the hero.
 */
@Component({
  selector: 'app-weather-effects',
  standalone: true,
  templateUrl: './weather-effects.component.html',
  styleUrl: './weather-effects.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WeatherEffectsComponent {
  protected readonly atmosphere = inject(AtmosphereService);

  protected readonly rainDrops: RainDrop[] = Array.from({ length: 70 }, (_, id) => ({
    id,
    left: Math.random() * 100,
    duration: 0.45 + Math.random() * 0.5,
    delay: Math.random() * 2
  }));

  protected readonly snowFlakes: SnowFlake[] = Array.from({ length: 55 }, (_, id) => ({
    id,
    left: Math.random() * 100,
    duration: 7 + Math.random() * 8,
    delay: Math.random() * 10,
    size: 2 + Math.random() * 3,
    drift: Math.random() * 50 - 25
  }));

  protected readonly leaves: FallingLeaf[] = Array.from({ length: 28 }, (_, id) => ({
    id,
    left: Math.random() * 100,
    duration: 7 + Math.random() * 6,
    delay: Math.random() * 10,
    drift: Math.random() * 70 - 35,
    variant: id % 3
  }));
}
