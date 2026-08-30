import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18nService } from './i18n.service';

/**
 * Template ergonomics wrapper around `I18nService.t()`. Marked impure so the
 * translated text updates immediately when the active language changes.
 */
@Pipe({ name: 't', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(key: string, vars?: Record<string, string | number>): string {
    return this.i18n.t(key, vars);
  }
}
