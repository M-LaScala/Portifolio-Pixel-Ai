import { Injectable, computed, effect, signal } from '@angular/core';
import { IDENTITY } from '../content/identity.content';
import { localStore } from '../platform/storage';
import { en } from './dictionaries/en';
import { Dictionary, pt } from './dictionaries/pt';
import { LOCALE_BY_LANG, Lang, Localized } from './lang';

const DICTIONARIES: Record<Lang, Dictionary> = { pt, en };
const STORAGE_KEY = 'lang';

/** Every dotted path that resolves to a string in the dictionary, e.g. `'nav.home'`. */
type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : T[K] extends readonly unknown[]
      ? never
      : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type TranslationKey = Leaves<Dictionary>;
export type TranslationVars = Record<string, string | number>;

/**
 * Runtime, signal-based i18n. Switching language updates every template instantly,
 * without a reload or a second build — ideal for a static GitHub Pages deployment.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(this.initialLang());
  readonly dict = computed(() => DICTIONARIES[this.lang()]);
  readonly locale = computed(() => LOCALE_BY_LANG[this.lang()]);
  /** `{{name}}`, `{{role}}`... available in every text (see identity.content.ts). */
  readonly globals = computed<TranslationVars>(() => globalsFor(this.lang()));

  constructor() {
    effect(() => {
      const lang = this.lang();
      localStore.set(STORAGE_KEY, lang);
      document.documentElement.lang = LOCALE_BY_LANG[lang];
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', interpolate(DICTIONARIES[lang].meta.description, globalsFor(lang)));
    });
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }

  toggle(): void {
    this.lang.update((lang) => (lang === 'pt' ? 'en' : 'pt'));
  }

  t(key: TranslationKey, vars?: TranslationVars): string {
    const raw = key
      .split('.')
      .reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], this.dict());
    const text = typeof raw === 'string' ? raw : key;
    return interpolate(text, vars ? { ...this.globals(), ...vars } : this.globals());
  }

  /** Picks the active language from a `{ pt, en }` content object. */
  pick<T>(value: Localized<T>): T {
    return value[this.lang()];
  }

  format(text: string, vars: TranslationVars = {}): string {
    return interpolate(text, { ...this.globals(), ...vars });
  }

  /** Formats a `YYYY-MM` string as a short localized month + year (e.g. "set. 2022" / "Sep 2022"). */
  monthYear(yearMonth: string): string {
    const [year, month] = yearMonth.split('-').map(Number);
    const date = new Date(Date.UTC(year, (month || 1) - 1, 15));
    return new Intl.DateTimeFormat(this.locale(), { month: 'short', year: 'numeric', timeZone: 'UTC' })
      .format(date)
      .replace(/ de /g, ' ');
  }

  private initialLang(): Lang {
    const saved = localStore.get(STORAGE_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
    const preferred = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase();
    return preferred.startsWith('pt') ? 'pt' : 'en';
  }
}

function globalsFor(lang: Lang): TranslationVars {
  return {
    name: IDENTITY.name,
    firstName: IDENTITY.firstName,
    lastName: IDENTITY.lastName,
    role: IDENTITY.role[lang],
    headline: IDENTITY.headline[lang]
  };
}

function interpolate(text: string, vars: TranslationVars): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match
  );
}
