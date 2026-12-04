import { RITUAL_COST_GROWTH, RITUAL_IDS, RITUALS } from '../data/spirit';
import { castRitual, getRitualCost, isRitualUnlocked } from '../engine/spirit';
import type { GameState } from '../engine/state';
import { getLocale, t } from '../i18n';
import { costResources, createCostView } from './costView';
import { describeRitualEffects, ritualName } from './describe';
import { button, h, hiddenSlot, slot, textSlot } from './dom';
import type { Act } from './forestTab';
import { formatNumber } from './format';

/** Rituals paid in Glow: each one changes the forest for a while. */
export function createSpiritTab(act: Act): {
  element: HTMLElement;
  render: (state: GameState) => void;
} {
  const cards = RITUAL_IDS.map((id) => {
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
    h('p', { className: 'muted intro', text: t('spirit.intro') }),
    h('p', {
      className: 'muted intro',
      text: t('spirit.prices', {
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
          card.setStatus(
            left > 0 ? t('ritual.active', { days: formatNumber(left, { locale }) }) : '',
          );
        }
      }
    },
  };
}

/** The Spirit tab opens with the first ritual. */
export function isSpiritOpen(state: GameState): boolean {
  return RITUAL_IDS.some((id) => isRitualUnlocked(state, id));
}
