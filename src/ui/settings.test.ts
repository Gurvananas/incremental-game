import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  browserLocale,
  parseSettings,
  pickLocale,
  resolveTheme,
  serializeSettings,
  type Settings,
} from './settings';

describe('parseSettings', () => {
  it('gives the defaults when nothing is stored or the text is unreadable', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{not json')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('42')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('null')).toEqual(DEFAULT_SETTINGS);
  });

  it('reads back what was written', () => {
    const settings: Settings = {
      locale: 'fr',
      theme: 'dark',
      textSize: 'larger',
      notation: 'scientific',
      shortcuts: false,
    };
    expect(parseSettings(serializeSettings(settings))).toEqual(settings);
  });

  it('keeps the default of each missing or unknown field', () => {
    expect(
      parseSettings('{"theme":"sepia","textSize":"large","locale":"xx","notation":3}'),
    ).toEqual({ ...DEFAULT_SETTINGS, textSize: 'large' });
  });
});

describe('resolveTheme', () => {
  it('follows the system unless the player chose', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('browserLocale', () => {
  it('takes the first language the game speaks, region aside', () => {
    expect(browserLocale(['de-DE', 'fr-CA', 'en'])).toBe('fr');
    expect(browserLocale(['EN-gb'])).toBe('en');
  });

  it('gives nothing when no language is spoken', () => {
    expect(browserLocale(['de', 'es'])).toBeNull();
    expect(browserLocale([])).toBeNull();
  });
});

describe('pickLocale', () => {
  const chosen: Settings = { ...DEFAULT_SETTINGS, locale: 'en' };

  it('puts the URL first, then the choice, then the browser, then English', () => {
    expect(pickLocale('fr', chosen, ['en'])).toBe('fr');
    expect(pickLocale(null, chosen, ['fr'])).toBe('en');
    expect(pickLocale(null, DEFAULT_SETTINGS, ['fr-FR'])).toBe('fr');
    expect(pickLocale(null, DEFAULT_SETTINGS, ['de'])).toBe('en');
  });
});
