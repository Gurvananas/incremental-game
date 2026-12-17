import { h } from './dom';

const MAX_ENTRIES = 50;

export interface Journal {
  readonly element: HTMLElement;
  add(text: string): void;
  /** Adds an entry built elsewhere (a rare event to click). */
  addEntry(entry: HTMLLIElement): void;
}

/** The journal shows the newest entry first. */
export function createJournal(): Journal {
  const list = h('ol', { className: 'journal-list' });
  const addEntry = (entry: HTMLLIElement): void => {
    list.prepend(entry);
    while (list.children.length > MAX_ENTRIES) {
      list.lastElementChild?.remove();
    }
  };
  return {
    element: list,
    add(text) {
      addEntry(h('li', { text }));
    },
    addEntry,
  };
}
