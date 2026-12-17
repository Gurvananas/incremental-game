import { isLocale, type Locale } from '../i18n';
import { NOTATIONS, type Notation } from './format';

/**
 * The player's preferences. They are not part of the game: they live apart from the save,
 * in this browser only, and a broken or older settings text never stops the game.
 */

export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const TEXT_SIZES = ['small', 'normal', 'large', 'larger'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

/** How much each text size scales every font size of the page. */
export const TEXT_SCALE: Readonly<Record<TextSize, number>> = {
  small: 0.9,
  normal: 1,
  large: 1.15,
  larger: 1.3,
};

export interface Settings {
  /** The language last chosen; null until the player picks one (the browser's is used). */
  readonly locale: Locale | null;
  readonly theme: Theme;
  readonly textSize: TextSize;
  readonly notation: Notation;
  readonly shortcuts: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  locale: null,
  theme: 'system',
  textSize: 'normal',
  notation: 'short',
  shortcuts: true,
};

function oneOf<T extends string>(values: readonly T[], value: unknown, fallback: T): T {
  return (values as readonly unknown[]).includes(value) ? (value as T) : fallback;
}

/** Reads stored settings. Anything missing or unknown keeps its default. */
export function parseSettings(text: string | null): Settings {
  let raw: unknown = null;
  try {
    raw = text === null ? null : JSON.parse(text);
  } catch {
    // unreadable: defaults
  }
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_SETTINGS;
  }
  const record = raw as Record<string, unknown>;
  const locale =
    typeof record.locale === 'string' && isLocale(record.locale) ? record.locale : null;
  return {
    locale,
    theme: oneOf(THEMES, record.theme, DEFAULT_SETTINGS.theme),
    textSize: oneOf(TEXT_SIZES, record.textSize, DEFAULT_SETTINGS.textSize),
    notation: oneOf(NOTATIONS, record.notation, DEFAULT_SETTINGS.notation),
    shortcuts:
      typeof record.shortcuts === 'boolean' ? record.shortcuts : DEFAULT_SETTINGS.shortcuts,
  };
}

export function serializeSettings(settings: Settings): string {
  return JSON.stringify(settings);
}

/** The theme to draw: the one chosen, or the system's when the player left it to the system. */
export function resolveTheme(theme: Theme, systemDark: boolean): 'light' | 'dark' {
  if (theme === 'system') {
    return systemDark ? 'dark' : 'light';
  }
  return theme;
}

/** The first browser language the game speaks: fr-CA gives fr. */
export function browserLocale(languages: readonly string[]): Locale | null {
  for (const language of languages) {
    const base = language.toLowerCase().split('-')[0] ?? '';
    if (isLocale(base)) {
      return base;
    }
  }
  return null;
}

/** The language of a page: the URL's, then the player's choice, then the browser's, then English. */
export function pickLocale(
  fromUrl: Locale | null,
  settings: Settings,
  languages: readonly string[],
): Locale {
  return fromUrl ?? settings.locale ?? browserLocale(languages) ?? 'en';
}
