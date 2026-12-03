import { LOCALES, getLocale, setLocale } from './i18n';
import { localeFromSearch, pageHref } from './ui/pages';
import { buildWiki } from './ui/wiki/content';
import { mountWiki } from './ui/wiki/render';
import './ui/style.css';
import './ui/wiki/wiki.css';

/** Entry point of the wiki page: everything on it is read from the game data. */

setLocale(localeFromSearch(window.location.search));
const locale = getLocale();
document.documentElement.lang = locale;

const wiki = buildWiki(__APP_VERSION__);
document.title = wiki.title;

const root = document.getElementById('app');
if (root === null) {
  throw new Error('Missing #app element');
}

mountWiki(root, wiki, {
  locale,
  gameHref: pageHref('game', locale),
  languages: LOCALES.map((other) => ({ locale: other, href: pageHref('wiki', other) })),
});

// The page is built by script: jump to the linked entry now that it exists.
if (window.location.hash.length > 1) {
  document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
}
