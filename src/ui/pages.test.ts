import { describe, expect, it } from 'vitest';
import { localeFromSearch, pageHref } from './pages';

describe('pageHref', () => {
  it('links to English pages without a parameter', () => {
    expect(pageHref('game', 'en')).toBe('./');
    expect(pageHref('wiki', 'en')).toBe('./wiki.html');
  });

  it('keeps other languages in the URL', () => {
    expect(pageHref('wiki', 'fr')).toBe('./wiki.html?lang=fr');
    expect(pageHref('game', 'fr')).toBe('./?lang=fr');
  });
});

describe('localeFromSearch', () => {
  it('reads a known language', () => {
    expect(localeFromSearch('?lang=fr&debug')).toBe('fr');
  });

  it('falls back to English', () => {
    expect(localeFromSearch('')).toBe('en');
    expect(localeFromSearch('?lang=xx')).toBe('en');
  });
});
