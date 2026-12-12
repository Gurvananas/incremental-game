import { LOCALES, getLocale, t } from '../i18n';
import { button, h } from './dom';
import { NOTATIONS, formatNumber } from './format';
import { withLocale } from './pages';
import { TEXT_SIZES, THEMES, type Settings } from './settings';

export interface SettingsControls {
  get(): Settings;
  /** Stores the new settings and applies them to the page. */
  set(next: Settings): void;
}

export interface SettingsPanel {
  /** The header button that opens the panel. */
  readonly button: HTMLButtonElement;
  readonly dialog: HTMLDialogElement;
  open(): void;
}

/**
 * Language and notation are written once into texts built at start-up: changing them reloads
 * the page, and this hash opens the panel again afterwards.
 */
const REOPEN_HASH = '#settings';

/** Shown in both notations, so the player sees what each one looks like. */
const NOTATION_EXAMPLE = 1_234_567;

interface Choice<T> {
  readonly value: T;
  readonly label: string;
}

interface ChoiceGroup {
  readonly element: HTMLElement;
  refresh(): void;
}

/** A row of buttons, one per value, the current one pressed. */
function choiceGroup<T>(
  label: string,
  choices: readonly Choice<T>[],
  current: () => T,
  choose: (value: T) => void,
): ChoiceGroup {
  const buttons = choices.map((choice) =>
    button({ className: 'choice', text: choice.label }, [], () => {
      choose(choice.value);
      refresh();
    }),
  );
  const refresh = (): void => {
    const value = current();
    buttons.forEach((element, i) => {
      element.setAttribute('aria-pressed', String(choices[i]?.value === value));
    });
  };
  refresh();
  const group = h('div', { className: 'choices' }, buttons);
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  return {
    element: h('div', { className: 'setting' }, [
      h('span', { className: 'setting-label', text: label }),
      group,
    ]),
    refresh,
  };
}

/** Reloads the page at this query. A new hash alone would not reload: set the URL, then reload. */
function reloadIntoPanel(search: string): void {
  window.history.replaceState(null, '', `${window.location.pathname}${search}${REOPEN_HASH}`);
  window.location.reload();
}

/** True once if the page was reloaded from the panel; clears the hash from the address bar. */
export function takeReopenRequest(): boolean {
  if (window.location.hash !== REOPEN_HASH) {
    return false;
  }
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  return true;
}

/** The settings dialog, built once. Theme and text size apply at once, without reloading. */
export function createSettingsPanel(controls: SettingsControls): SettingsPanel {
  const locale = getLocale();
  const update = (change: Partial<Settings>): void =>
    controls.set({ ...controls.get(), ...change });

  const groups = [
    choiceGroup(
      t('settings.language'),
      LOCALES.map((value) => ({ value, label: t(`language.${value}`) })),
      getLocale,
      (value) => {
        update({ locale: value });
        if (value !== locale) {
          reloadIntoPanel(withLocale(window.location.search, value));
        }
      },
    ),
    choiceGroup(
      t('settings.theme'),
      THEMES.map((value) => ({ value, label: t(`settings.theme.${value}`) })),
      () => controls.get().theme,
      (theme) => update({ theme }),
    ),
    choiceGroup(
      t('settings.textSize'),
      TEXT_SIZES.map((value) => ({ value, label: t(`settings.textSize.${value}`) })),
      () => controls.get().textSize,
      (textSize) => update({ textSize }),
    ),
    choiceGroup(
      t('settings.notation'),
      NOTATIONS.map((value) => ({
        value,
        label: t(`settings.notation.${value}`, {
          example: formatNumber(NOTATION_EXAMPLE, { locale, notation: value }),
        }),
      })),
      () => controls.get().notation,
      (notation) => {
        const before = controls.get().notation;
        update({ notation });
        if (notation !== before) {
          reloadIntoPanel(window.location.search);
        }
      },
    ),
  ];

  const dialog = h('dialog', { className: 'settings' });
  const close = button({ className: 'choice', text: t('settings.close') }, [], () =>
    dialog.close(),
  );
  dialog.append(
    h('div', { className: 'settings-body' }, [
      h('div', { className: 'settings-head' }, [h('h2', { text: t('settings.title') }), close]),
      ...groups.map((group) => group.element),
      h('p', { className: 'settings-note', text: t('settings.note') }),
    ]),
  );
  // A click on the backdrop lands on the dialog itself, outside its body: close.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  const open = (): void => {
    groups.forEach((group) => group.refresh());
    if (!dialog.open) {
      dialog.showModal();
    }
  };
  const openButton = button({ className: 'settings-link', text: t('settings.open') }, [], open);
  openButton.setAttribute('aria-haspopup', 'dialog');

  return { button: openButton, dialog, open };
}
