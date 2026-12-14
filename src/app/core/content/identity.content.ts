import { Localized } from '../i18n/lang';

/**
 * Who the portfolio is about: the information that shows up all over the site.
 * Change it here and it changes everywhere — the HUD, the boot screen, the browser tab title,
 * the billboard, Matheus's dialogue and every text that uses a placeholder.
 *
 * In the texts (`i18n/dictionaries/pt.ts` and `en.ts`) write these placeholders instead of the
 * values themselves: `{{name}}`, `{{firstName}}`, `{{lastName}}`, `{{role}}`, `{{headline}}`.
 *
 * Only exception: `src/index.html` repeats the name and role in its <title> and meta tags, because
 * search engines and link previews read them before the app starts. Update them there too.
 */
export const IDENTITY = {
  name: 'Matheus La Scala',
  firstName: 'Matheus',
  lastName: 'La Scala',
  role: { pt: 'Desenvolvedor Back-end', en: 'Back-end Developer' } satisfies Localized,
  /** Short stack under the name on the boot screen. */
  stackShort: 'C# / .NET',
  headline: {
    pt: 'C# / .NET · APIs REST · Oracle PL/SQL',
    en: 'C# / .NET · REST APIs · Oracle PL/SQL'
  } satisfies Localized,
  email: 'matheus.lascala02@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/matheuslascala/',
    github: 'https://github.com/M-LaScala'
  }
};
