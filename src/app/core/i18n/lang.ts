export type Lang = 'pt' | 'en';

export const LANGS: readonly Lang[] = ['pt', 'en'];

/** A value written in every supported language. Used by content files (resume data, etc.). */
export type Localized<T = string> = Record<Lang, T>;

export const LOCALE_BY_LANG: Record<Lang, string> = {
  pt: 'pt-BR',
  en: 'en-US'
};
