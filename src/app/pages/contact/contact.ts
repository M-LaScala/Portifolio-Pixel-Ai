import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AchievementsService } from '../../core/achievements/achievements.service';
import { AudioService } from '../../core/audio/audio.service';
import { PROFILE } from '../../core/content/profile.content';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { GameWindow } from '../../layout/game-window';
import { WorldService } from '../../game/world/world.service';
import { PixelIcon } from '../../shared/pixel-icon';

type Subject = 'job' | 'freelance' | 'chat';
const MESSAGE_MIN = 20;
type Field = 'name' | 'email' | 'subject' | 'message';

/**
 * "Village post office". GitHub Pages has no backend, so the letter is delivered through the
 * visitor's e-mail app (mailto:) — and the pigeon on the mailbox flies away with it.
 */
@Component({
  selector: 'app-contact',
  imports: [GameWindow, PixelIcon, TranslatePipe, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact {
  protected readonly i18n = inject(I18nService);
  private readonly audio = inject(AudioService);
  private readonly achievements = inject(AchievementsService);
  private readonly world = inject(WorldService);

  protected readonly profile = PROFILE;
  protected readonly subjects: Subject[] = ['job', 'freelance', 'chat'];
  protected readonly messageMin = MESSAGE_MIN;
  protected readonly sent = signal(false);
  protected readonly copied = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['job' as Subject, Validators.required],
    message: ['', [Validators.required, Validators.minLength(MESSAGE_MIN)]]
  });

  protected invalid(field: Field): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  protected error(field: Field): string {
    const errors = this.form.controls[field].errors;
    if (!errors) return '';
    if (errors['required']) return this.i18n.t('contact.errors.required');
    if (errors['email']) return this.i18n.t('contact.errors.email');
    if (errors['minlength']) return this.i18n.t('contact.errors.minLength', { n: errors['minlength'].requiredLength });
    return '';
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.audio.play('click');
      document.querySelector<HTMLElement>('.contact [aria-invalid="true"]')?.focus();
      return;
    }
    const { name, email, subject, message } = this.form.getRawValue();
    const subjectLabel = this.i18n.dict().contact.subjects[subject];
    const mailSubject = this.i18n.t('contact.mailSubject', { subject: subjectLabel, name });
    const body = `${message}\n\n${this.i18n.t('contact.mailFrom', { name, email })}`;
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`;

    this.world.sendLetter();
    this.achievements.unlock('messenger');
    this.sent.set(true);
    this.form.reset({ name: '', email: '', subject: 'job', message: '' });
  }

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      this.copied.set(true);
      this.audio.play('click');
      setTimeout(() => this.copied.set(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }
}
