import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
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

/**
 * The title screen: name plate, the controls hint and, while you talk to Matheus (the NPC by the
 * campfire), an RPG dialogue box. Closing the dialogue (X or Esc) leaves Matheus waiting with his balloon.
 */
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
  protected readonly world = inject(WorldService);

  protected readonly profile = PROFILE;
  protected readonly years = yearsOfExperience();
  protected readonly stats = HEADLINE_STATS;

  protected readonly lineIndex = signal(0);
  /** The full introduction on the first chat of the session, a short greeting afterwards. */
  private readonly lines = computed(() => {
    const home = this.i18n.dict().home;
    return this.world.talkMode() === 'intro' ? home.dialogue : [home.dialogueAgain];
  });
  protected readonly isLast = computed(() => this.lineIndex() >= this.lines().length - 1);
  private readonly line = computed(() =>
    this.i18n.format(this.lines()[Math.min(this.lineIndex(), this.lines().length - 1)], { forecast: this.atmosphere.forecast() })
  );
  protected readonly speech = typewriter(this.line, {
    instant: this.world.reducedMotion,
    onTick: () => {
      if (this.world.talking()) this.audio.play('type');
    }
  });
  private readonly dialogue = viewChild<ElementRef<HTMLElement>>('dialogue');

  /** The controls hint fades out once the visitor walks on their own, then leaves the page. */
  protected readonly controlsGone = signal(this.world.explored());

  constructor() {
    // Every new conversation starts from its first line, typed again.
    effect(() => {
      if (!this.world.talking()) return;
      untracked(() => {
        this.lineIndex.set(0);
        this.speech.restart();
      });
    });

    // Keep the horizon (and the hero) above the dialogue box while it is open.
    effect((onCleanup) => {
      const el = this.dialogue()?.nativeElement;
      if (!el) {
        this.world.setInsets({ right: 0, bottom: 0 });
        return;
      }
      const report = () => this.world.setInsets({ right: 0, bottom: Math.max(0, window.innerHeight - el.getBoundingClientRect().top + 6) });
      const observer = new ResizeObserver(report);
      observer.observe(el);
      window.addEventListener('resize', report);
      el.addEventListener('animationend', report);
      report();
      onCleanup(() => {
        observer.disconnect();
        window.removeEventListener('resize', report);
        el.removeEventListener('animationend', report);
        this.world.setInsets({ right: 0, bottom: 0 });
      });
    });
  }

  protected advance(): void {
    if (!this.speech.done()) {
      this.speech.complete();
      return;
    }
    // The last line stays on screen (with the buttons) until the visitor closes the dialogue.
    if (this.isLast()) return;
    this.audio.play('click');
    this.lineIndex.update((i) => i + 1);
  }

  protected close(): void {
    this.speech.complete();
    this.audio.play('click');
    this.world.endTalk();
  }

  protected controlsAnimationEnd(event: AnimationEvent): void {
    // Angular scopes component keyframe names with a prefix, so match the end of the name.
    if (event.animationName.endsWith('controls-out')) this.controlsGone.set(true);
  }
}
