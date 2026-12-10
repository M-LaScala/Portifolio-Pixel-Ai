import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AtmosphereService } from '../../core/atmosphere/atmosphere.service';
import { AudioService } from '../../core/audio/audio.service';
import { HEADLINE_STATS, PROFILE, yearsOfExperience } from '../../core/content/profile.content';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { WorldService } from '../../game/world/world.service';
import { PixelIcon } from '../../shared/pixel-icon';
import { typewriter } from '../../shared/typewriter';

/** The title screen: name plate, an RPG dialogue with the hero and the controls. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, PixelIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  protected readonly i18n = inject(I18nService);
  private readonly atmosphere = inject(AtmosphereService);
  private readonly audio = inject(AudioService);
  private readonly world = inject(WorldService);

  protected readonly profile = PROFILE;
  protected readonly years = yearsOfExperience();
  protected readonly stats = HEADLINE_STATS;

  protected readonly lineIndex = signal(0);
  private readonly lines = computed(() => this.i18n.dict().home.dialogue);
  protected readonly isLast = computed(() => this.lineIndex() >= this.lines().length - 1);
  private readonly line = computed(() =>
    this.i18n.format(this.lines()[this.lineIndex()], { forecast: this.atmosphere.forecast() })
  );
  protected readonly speech = typewriter(this.line, {
    instant: this.world.reducedMotion,
    onTick: () => this.audio.play('type')
  });
  private readonly dialogue = viewChild.required<ElementRef<HTMLElement>>('dialogue');

  constructor() {
    // Keep the horizon (and the hero) above the dialogue box.
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.dialogue().nativeElement;
      const report = () => this.world.setInsets({ right: 0, bottom: Math.max(0, window.innerHeight - el.getBoundingClientRect().top + 6) });
      const observer = new ResizeObserver(report);
      observer.observe(el);
      window.addEventListener('resize', report);
      el.addEventListener('animationend', report);
      report();
      destroyRef.onDestroy(() => {
        observer.disconnect();
        window.removeEventListener('resize', report);
        this.world.setInsets({ right: 0, bottom: 0 });
      });
    });
  }

  protected advance(): void {
    if (!this.speech.done()) {
      this.speech.complete();
      return;
    }
    this.audio.play('click');
    this.lineIndex.update((i) => (i + 1) % this.lines().length);
  }
}
