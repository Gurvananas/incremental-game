import { RITUAL_COST_GROWTH, RITUAL_IDS, RITUALS, type RitualDef } from '../data/spirit';
import { castRitual } from '../engine/rituals';
import { getRitualCost, isRitualUnlocked } from '../engine/spirit';
import type { GameState } from '../engine/state';
import { getLocale, t } from '../i18n';
import { costResources, createCostView } from './costView';
import { describeRitualEffects, ritualName } from './describe';
import { button, h, hiddenSlot, slot, textSlot } from './dom';
import type { Act } from './forestTab';
import { formatNumber } from './format';

type RitualTab = RitualDef['tab'];

/** Rituals paid in Glow (Spirit) or Rings (Memory): each one changes the forest for a while. */
export function createRitualsTab(
  act: Act,
  tab: RitualTab,
): {
  element: HTMLElement;
  render: (state: GameState) => void;
} {
  const ids = RITUAL_IDS.filter((id) => RITUALS[id].tab === tab);
  const cards = ids.map((id) => {
    const cost = createCostView(costResources(RITUALS[id].cost));
    const status = h('span', { className: 'card-count' });
    const element = button(
      { className: 'card', title: t(`ritual.${id}.desc`) },
      [
        h('span', { className: 'card-head' }, [
          h('span', { className: 'card-name', text: ritualName(id) }),
          status,
        ]),
        cost.element,
        h('span', { className: 'card-effect', text: describeRitualEffects(id).join(' · ') }),
      ],
      () => act((state) => castRitual(state, id)),
    );
    return {
      id,
      element,
      cost,
      setStatus: textSlot(status),
      setHidden: hiddenSlot(element),
      setDisabled: slot((disabled: boolean) => {
        element.disabled = disabled;
      }),
    };
  });

  const element = h('div', {}, [
    h('p', { className: 'muted intro', text: t(`${tab}.intro`) }),
    h('p', {
      className: 'muted intro',
      text: t(`${tab}.prices`, {
        factor: formatNumber(RITUAL_COST_GROWTH, { locale: getLocale() }),
      }),
    }),
    h(
      'div',
      { className: 'cards' },
      cards.map((card) => card.element),
    ),
  ]);

  return {
    element,
    render(state) {
      const locale = getLocale();
      for (const card of cards) {
        const show = isRitualUnlocked(state, card.id);
        card.setHidden(!show);
        if (show) {
          card.setDisabled(!card.cost.update(state, getRitualCost(state, card.id)));
          const left = Math.ceil(state.rituals.active[card.id]);
          const pending = RITUALS[card.id].longerSummer > 0 ? state.rituals.pendingSummer : 0;
          card.setStatus(
            left > 0
              ? t('ritual.active', { days: formatNumber(left, { locale }) })
              : pending > 0
                ? t('ritual.pending', { days: formatNumber(pending, { locale }) })
                : '',
          );
        }
      }
    },
  };
}

/** A rituals tab opens with its first ritual. */
export function isRitualsTabOpen(state: GameState, tab: RitualTab): boolean {
  return RITUAL_IDS.some((id) => RITUALS[id].tab === tab && isRitualUnlocked(state, id));
}
