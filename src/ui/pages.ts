import { isLocale, type Locale } from '../i18n';

/** The two pages of the site: the game and its wiki. */
export type Page = 'game' | 'wiki';

const FILES: Readonly<Record<Page, string>> = { game: './', wiki: './wiki.html' };

/**
 * Relative link to a page in a language. The language is always written, so that it wins
 * over the one remembered in the settings.
 */
export function pageHref(page: Page, locale: Locale): string {
  return `${FILES[page]}?lang=${locale}`;
}

/** The language asked for in the URL (?lang=fr), if any. */
export function localeInSearch(search: string): Locale | null {
  const lang = new URLSearchParams(search).get('lang');
  return lang !== null && isLocale(lang) ? lang : null;
}

/** The same URL query in another language, other parameters (?debug) kept. */
export function withLocale(search: string, locale: Locale): string {
  const params = new URLSearchParams(search);
  params.set('lang', locale);
  return `?${params.toString()}`;
}
