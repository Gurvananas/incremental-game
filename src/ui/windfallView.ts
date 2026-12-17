import { WINDFALLS, WINDFALL_DAYS, type WindfallKind } from '../data/windfalls';
import type { GameState, Windfall } from '../engine/state';
import { catchWindfall, windfallReward } from '../engine/windfalls';
import { getLocale, t } from '../i18n';
import { resourceName } from './describe';
import { button, h, slot, textSlot } from './dom';
import type { Act } from './forestTab';
import { formatNumber } from './format';
import type { Journal } from './journal';

export interface WindfallView {
  /** Shows the rare event waiting, if any, and closes the one that left. */
  render(state: GameState): void;
}

interface Shown {
  readonly id: number;
  readonly kind: WindfallKind;
  readonly entry: HTMLLIElement;
  readonly setReward: (text: string) => void;
  readonly setLeft: (percent: string) => void;
  /** What catching it gave, once caught. */
  caught: number | null;
}

function gain(kind: WindfallKind, amount: number): string {
  return t('windfall.gain', {
    amount: formatNumber(amount, { locale: getLocale() }),
    resource: resourceName(WINDFALLS[kind].resource),
  });
}

/**
 * A rare event is an entry of the journal with a button and a bar that empties while it
 * waits. Caught, it tells what it gave; missed, it fades without costing anything.
 * `select` reads its place in the state: the random events, or the weather ones.
 */
export function createWindfallView(
  journal: Journal,
  act: Act,
  select: (state: GameState) => Windfall | null,
): WindfallView {
  let shown: Shown | null = null;

  const close = (current: Shown): void => {
    const text =
      current.caught === null
        ? t(`windfall.${current.kind}.missed`)
        : t(`windfall.${current.kind}.caught`, { gain: gain(current.kind, current.caught) });
    current.entry.replaceChildren(text);
    // Back to a plain line of the journal.
    current.entry.className = current.caught === null ? 'missed' : 'caught';
  };

  const open = (id: number, kind: WindfallKind): Shown => {
    const reward = h('span', { className: 'windfall-reward' });
    const fill = h('span', { className: 'windfall-fill' });
    const current: Shown = {
      id,
      kind,
      entry: h('li', { className: 'windfall' }),
      setReward: textSlot(reward),
      setLeft: slot((percent: string) => {
        fill.style.width = percent;
      }),
      caught: null,
    };
    const take = button(
      { className: 'windfall-catch' },
      [h('span', { className: 'windfall-action', text: t(`windfall.${kind}.action`) }), reward],
      () =>
        act((state) => {
          if (select(state)?.id !== id) {
            return state;
          }
          current.caught = windfallReward(state, kind);
          return catchWindfall(state, id);
        }),
    );
    current.entry.append(
      h('span', { text: t(`windfall.${kind}.appears`) }),
      take,
      h('span', { className: 'windfall-bar' }, [fill]),
    );
    journal.addEntry(current.entry);
    return current;
  };

  return {
    render(state) {
      const waiting = select(state);
      if (shown !== null && shown.id !== waiting?.id) {
        close(shown);
        shown = null;
      }
      if (waiting === null) {
        return;
      }
      shown ??= open(waiting.id, waiting.kind);
      const reward = windfallReward(state, waiting.kind);
      const resource = resourceName(WINDFALLS[waiting.kind].resource);
      shown.setReward(reward > 0 ? gain(waiting.kind, reward) : t('windfall.full', { resource }));
      const left = Math.max(0, Math.min(1, (waiting.until - state.days) / WINDFALL_DAYS));
      // Whole tenths of a percent: the bar moves smoothly without rewriting the style each frame.
      shown.setLeft(`${Math.round(left * 1000) / 10}%`);
    },
  };
}
