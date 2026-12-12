import { describe, expect, it } from 'vitest';
import { localeInSearch, pageHref, withLocale } from './pages';

describe('pageHref', () => {
  it('always names the language, so it wins over the remembered one', () => {
    expect(pageHref('game', 'en')).toBe('./?lang=en');
    expect(pageHref('wiki', 'en')).toBe('./wiki.html?lang=en');
    expect(pageHref('wiki', 'fr')).toBe('./wiki.html?lang=fr');
    expect(pageHref('game', 'fr')).toBe('./?lang=fr');
  });
});

describe('localeInSearch', () => {
  it('reads a known language', () => {
    expect(localeInSearch('?lang=fr&debug')).toBe('fr');
  });

  it('gives nothing when the URL names no known language', () => {
    expect(localeInSearch('')).toBeNull();
    expect(localeInSearch('?lang=xx')).toBeNull();
  });
});

describe('withLocale', () => {
  it('changes the language and keeps the other parameters', () => {
    expect(withLocale('?lang=en&debug', 'fr')).toBe('?lang=fr&debug=');
    expect(localeInSearch(withLocale('', 'fr'))).toBe('fr');
    expect(new URLSearchParams(withLocale('?debug', 'fr')).has('debug')).toBe(true);
  });
});
