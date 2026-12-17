import { setLocale } from '../i18n';
import { setNotation } from './format';
import { localeInSearch } from './pages';
import { TEXT_SCALE, pickLocale, resolveTheme, type Settings, type Theme } from './settings';

/** Applies the settings to the page: language, theme, text size and number notation. */

const DARK_QUERY = '(prefers-color-scheme: dark)';

let theme: Theme = 'system';
let followingSystem = false;

function paintTheme(): void {
  const systemDark = window.matchMedia(DARK_QUERY).matches;
  document.documentElement.dataset.theme = resolveTheme(theme, systemDark);
}

/** Theme, text size and notation. Can be called again when a setting changes. */
export function applyAppearance(settings: Settings): void {
  theme = settings.theme;
  paintTheme();
  if (!followingSystem) {
    // When the theme is left to the system, follow it as it changes (at dusk, say).
    window.matchMedia(DARK_QUERY).addEventListener('change', paintTheme);
    followingSystem = true;
  }
  document.documentElement.style.setProperty('--text-scale', String(TEXT_SCALE[settings.textSize]));
  setNotation(settings.notation);
}

/** Chooses and sets the language of the page. Returns the language the URL asked for, if any. */
export function applyLocale(settings: Settings): ReturnType<typeof localeInSearch> {
  const fromUrl = localeInSearch(window.location.search);
  const locale = pickLocale(fromUrl, settings, navigator.languages);
  setLocale(locale);
  document.documentElement.lang = locale;
  return fromUrl;
}
