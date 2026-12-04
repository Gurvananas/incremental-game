import { isLocale, type Locale } from '../i18n';

/** The two pages of the site: the game and its wiki. */
export type Page = 'game' | 'wiki';

const FILES: Readonly<Record<Page, string>> = { game: './', wiki: './wiki.html' };

/** Relative link to a page in a language. English is the default and needs no parameter. */
export function pageHref(page: Page, locale: Locale): string {
  return locale === 'en' ? FILES[page] : `${FILES[page]}?lang=${locale}`;
}

/** The language asked for in the URL (?lang=fr), English otherwise. */
export function localeFromSearch(search: string): Locale {
  const lang = new URLSearchParams(search).get('lang');
  return lang !== null && isLocale(lang) ? lang : 'en';
}
