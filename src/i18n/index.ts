import { en, type MessageKey } from './en';
import { fr } from './fr';

export type { MessageKey };

const DICTIONARIES = { en, fr } as const;

export type Locale = keyof typeof DICTIONARIES;

export const LOCALES = Object.keys(DICTIONARIES) as readonly Locale[];

let current: Locale = 'en';

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function setLocale(locale: Locale): void {
  current = locale;
}

export function getLocale(): Locale {
  return current;
}

/** French words that start with a vowel sound: a vowel, or a mute h (l’humus, but le hêtre). */
const FRENCH_ELIDING = /^(?:[aeiouyàâäéèêëîïôöùûü]|h(?:umus|erbe))/i;

/**
 * French elision before a filled placeholder: « de » followed by a word that starts
 * with a vowel sound becomes « d’ » (« de {resource} » gives « d’Eau », « de Sève »).
 * Returns the text that comes before the word, changed or not.
 */
export function elide(before: string, word: string): string {
  if (current !== 'fr' || !FRENCH_ELIDING.test(word)) {
    return before;
  }
  return before.replace(/(^|[\s(])([dD])e $/, '$1$2’');
}

/** Translates a key, falling back to English, and fills {placeholders}. */
export function t(key: MessageKey, params: Readonly<Record<string, string | number>> = {}): string {
  const dictionary: Partial<Record<MessageKey, string>> = DICTIONARIES[current];
  const template = dictionary[key] ?? en[key];
  let text = '';
  let last = 0;
  for (const match of template.matchAll(/\{(\w+)\}/g)) {
    const value = params[match[1] ?? ''];
    const filled = value === undefined ? match[0] : String(value);
    text = elide(text + template.slice(last, match.index), filled) + filled;
    last = match.index + match[0].length;
  }
  return text + template.slice(last);
}

/** Lists the {placeholders} of a template, sorted. Used by tests. */
export function placeholders(template: string): string[] {
  return [...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? '').sort();
}

export { en, fr };
