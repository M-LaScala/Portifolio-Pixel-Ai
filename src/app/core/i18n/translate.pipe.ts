import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18nService, TranslationKey, TranslationVars } from './i18n.service';

/**
 * `{{ 'nav.home' | t }}` — impure on purpose: the active language is a signal read inside
 * `transform`, so templates re-render as soon as the language changes.
 */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(key: TranslationKey, vars?: TranslationVars): string {
    return this.i18n.t(key, vars);
  }
}
