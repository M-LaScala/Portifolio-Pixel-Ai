export type Lang = 'pt' | 'en';

export const LANGUAGES: Lang[] = ['pt', 'en'];

/** Text expressed in every supported language. */
export type LocalizedText = Record<Lang, string>;
