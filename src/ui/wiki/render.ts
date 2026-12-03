import { t, type Locale } from '../../i18n';
import { h, link } from '../dom';
import type { Block, Entry, Inline, Items, Rich, Row, Section, Wiki } from './content';

/** Turns the wiki content into the page. Built once: the wiki never changes while it is open. */

export interface WikiNav {
  readonly locale: Locale;
  readonly gameHref: string;
  readonly languages: readonly { readonly locale: Locale; readonly href: string }[];
}

function inline(part: Inline): Node {
  return typeof part === 'string'
    ? document.createTextNode(part)
    : link({ text: part.text }, part.href);
}

function richNodes(text: Rich): Node[] {
  return text.map(inline);
}

/** Short pieces side by side; the stylesheet puts the separators between them. */
function itemsElement(items: Items): HTMLElement {
  return h(
    'span',
    { className: 'items' },
    items.map((item) => h('span', { className: 'item' }, richNodes(item))),
  );
}

function entryElement(entry: Entry): HTMLElement {
  const element = h('article', { className: 'entry' }, [
    h('h3', { text: entry.title }),
    ...(entry.summary === undefined ? [] : [h('p', { className: 'summary', text: entry.summary })]),
    h(
      'dl',
      { className: 'facts' },
      entry.facts.flatMap((fact) => [
        h('dt', { text: fact.label }),
        h('dd', {}, [itemsElement(fact.items)]),
      ]),
    ),
  ]);
  element.id = entry.id;
  return element;
}

function rowElement(row: Row): HTMLElement {
  const element = h(
    'tr',
    {},
    row.cells.map((cell, index) => h(index === 0 ? 'th' : 'td', {}, [itemsElement(cell)])),
  );
  if (row.id !== undefined) {
    element.id = row.id;
  }
  return element;
}

function blockElement(block: Block): HTMLElement {
  switch (block.kind) {
    case 'paragraph':
      return h('p', {}, richNodes(block.text));
    case 'list':
      return h(
        'ul',
        { className: 'wiki-list' },
        block.items.map((item) => h('li', {}, richNodes(item))),
      );
    case 'formula':
      return h('p', { className: 'formula', text: block.text });
    case 'table':
      return h('div', { className: 'table-scroll' }, [
        h('table', { className: 'wiki-table' }, [
          h('thead', {}, [
            h(
              'tr',
              {},
              block.head.map((label) => h('th', { text: label })),
            ),
          ]),
          h('tbody', {}, block.rows.map(rowElement)),
        ]),
      ]);
    case 'entries':
      return h('div', { className: 'entries' }, block.entries.map(entryElement));
  }
}

function sectionElement(section: Section): HTMLElement {
  const element = h('section', { className: 'panel wiki-section' }, [
    h('h2', { text: section.title }),
    ...section.blocks.map(blockElement),
  ]);
  element.id = section.id;
  return element;
}

function languageLinks(nav: WikiNav): HTMLElement {
  const element = h(
    'nav',
    { className: 'languages' },
    nav.languages.map((language) => {
      const anchor = link({ text: t(`language.${language.locale}`) }, language.href);
      anchor.lang = language.locale;
      if (language.locale === nav.locale) {
        anchor.setAttribute('aria-current', 'page');
      }
      // Stay on the same entry when switching language.
      anchor.addEventListener('click', () => {
        anchor.href = language.href + window.location.hash;
      });
      return anchor;
    }),
  );
  element.setAttribute('aria-label', t('wiki.languages'));
  return element;
}

export function mountWiki(root: HTMLElement, wiki: Wiki, nav: WikiNav): void {
  const contents = h('nav', { className: 'panel toc' }, [
    h('h2', { text: t('wiki.contents') }),
    h(
      'ol',
      {},
      wiki.sections.map((section) =>
        h('li', {}, [link({ text: section.title }, `#${section.id}`)]),
      ),
    ),
  ]);
  contents.setAttribute('aria-label', t('wiki.contents'));

  root.append(
    h('header', { className: 'top' }, [
      h('h1', { text: wiki.title }),
      link({ className: 'play', text: t('wiki.play') }, nav.gameHref),
      languageLinks(nav),
      h('span', { className: 'version', text: `v${__APP_VERSION__}` }),
    ]),
    h('p', { className: 'wiki-intro', text: wiki.intro }),
    h('div', { className: 'wiki-layout' }, [
      contents,
      h('main', { className: 'wiki-main' }, wiki.sections.map(sectionElement)),
    ]),
  );
}
