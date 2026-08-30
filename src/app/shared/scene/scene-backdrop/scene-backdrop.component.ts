import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AtmosphereService } from '../../../core/atmosphere/atmosphere.service';

interface Star {
  id: number;
  top: number;
  left: number;
  delay: number;
  size: number;
}

interface Cloud {
  id: number;
  top: number;
  width: number;
  duration: number;
  delay: number;
}

interface Tree {
  id: number;
  left: number;
  scale: number;
}

/**
 * Layered, art-directed pixel scenery (sky, sun/moon, clouds, hills, trees,
 * ground) that reads the current atmosphere and re-themes itself purely
 * through the global CSS custom properties — no per-combination JS branching.
 */
@Component({
  selector: 'app-scene-backdrop',
  standalone: true,
  templateUrl: './scene-backdrop.component.html',
  styleUrl: './scene-backdrop.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SceneBackdropComponent {
  protected readonly atmosphere = inject(AtmosphereService);

  protected readonly stars: Star[] = Array.from({ length: 46 }, (_, id) => ({
    id,
    top: Math.random() * 62,
    left: Math.random() * 100,
    delay: Math.random() * 4,
    size: Math.random() < 0.2 ? 3 : 2
  }));

  protected readonly clouds: Cloud[] = [
    { id: 0, top: 10, width: 120, duration: 70, delay: -10 },
    { id: 1, top: 24, width: 90, duration: 55, delay: -35 },
    { id: 2, top: 6, width: 150, duration: 85, delay: -55 }
  ];

  protected readonly trees: Tree[] = [
    { id: 0, left: 2, scale: 0.85 },
    { id: 1, left: 12, scale: 1.15 },
    { id: 2, left: 86, scale: 1.05 },
    { id: 3, left: 95, scale: 0.75 }
  ];
}
