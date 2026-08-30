import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Lang } from './i18n.types';
import { TranslationDictionary } from './translation.model';
import { en } from './translations/en';
import { pt } from './translations/pt';

const STORAGE_KEY = 'pixel-portfolio:lang';
const DICTIONARIES: Record<Lang, TranslationDictionary> = { pt, en };

/**
 * Lightweight, signal-based i18n service. Switching languages updates every
 * template instantly (no reload) since components read `t()` on each change
 * detection pass and the active language is a signal.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly lang = signal<Lang>(this.resolveInitialLang());

  constructor() {
    effect(() => {
      const current = this.lang();
      if (!this.isBrowser) return;
      localStorage.setItem(STORAGE_KEY, current);
      document.documentElement.lang = current;
    });
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }

  toggle(): void {
    this.lang.set(this.lang() === 'pt' ? 'en' : 'pt');
  }

  /** Resolves a dotted key path (e.g. "nav.home") against the active dictionary. */
  t(key: string, vars?: Record<string, string | number>): string {
    const dict = DICTIONARIES[this.lang()];
    const raw = key
      .split('.')
      .reduce<unknown>(
        (acc, part) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[part] : undefined),
        dict
      );

    let text = typeof raw === 'string' ? raw : key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replace(new RegExp(`{{\\s*${name}\\s*}}`, 'g'), String(value));
      }
    }
    return text;
  }

  private resolveInitialLang(): Lang {
    if (!this.isBrowser) return 'pt';

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'pt' || saved === 'en') return saved;

    const browserLang = navigator.language?.toLowerCase() ?? '';
    return browserLang.startsWith('pt') ? 'pt' : 'en';
  }
}
