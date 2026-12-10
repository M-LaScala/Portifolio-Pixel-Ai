import { Injectable, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { I18nService, TranslationKey } from './i18n.service';

/**
 * Route titles are translation keys (`title: 'pages.about'`). This strategy resolves them in the
 * active language and keeps the browser tab title in sync when the language changes.
 */
@Injectable()
export class I18nTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly i18n = inject(I18nService);
  private readonly key = signal<TranslationKey | null>(null);

  constructor() {
    super();
    effect(() => {
      const key = this.key();
      const site = this.i18n.t('meta.siteName');
      const page = key ? this.i18n.t(key) : this.i18n.t('meta.titleSuffix');
      this.title.setTitle(`${page} · ${site}`);
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.key.set((this.buildTitle(snapshot) as TranslationKey | undefined) ?? null);
  }
}
