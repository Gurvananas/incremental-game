import { afterEach, describe, expect, it } from 'vitest';
import { en, fr, placeholders, setLocale, t, type MessageKey } from './index';

afterEach(() => setLocale('en'));

describe('t', () => {
  it('fills placeholders', () => {
    expect(t('calendar.date', { season: 'Spring', day: 3, year: 1 })).toBe('Spring, day 3, year 1');
  });

  it('uses the current locale', () => {
    setLocale('fr');
    expect(t('resource.sap')).toBe('Sève');
  });

  it('leaves unknown placeholders visible', () => {
    expect(t('journal.welcomeBack')).toContain('{duration}');
  });

  it('elides « de » before a vowel or a mute h in French', () => {
    setLocale('fr');
    const reward = (resource: string) =>
      t('trial.reward.plant', { percent: '50', resource, name: 'Mousse' });
    expect(reward('Eau')).toBe('+50 % d’Eau pour : Mousse');
    expect(reward('Humus')).toBe('+50 % d’Humus pour : Mousse');
    expect(reward('Sève')).toBe('+50 % de Sève pour : Mousse');
    expect(reward('Hêtre')).toBe('+50 % de Hêtre pour : Mousse');
    expect(t('effect.storage', { amount: 50, resource: 'Eau' })).toBe('+50 de stockage d’Eau');
  });

  it('does not elide in English', () => {
    expect(t('effect.storage', { amount: 50, resource: 'Eau' })).toBe('+50 Eau storage');
  });
});

describe('dictionaries', () => {
  it('use the same placeholders in every language', () => {
    for (const [key, text] of Object.entries(fr)) {
      expect(placeholders(text), key).toEqual(placeholders(en[key as MessageKey]));
    }
  });
});
