import {
  CORRIDOR_COST,
  NEIGHBORS,
  NEIGHBOR_IDS,
  NEST_BOXES_MAX,
  SILT_MAX,
  TRUST_BONUS,
  TRUST_BONUS_FROM,
  TRUST_MAX,
} from '../data/exchanges';
import {
  areExchangesUnlocked,
  buildCorridor,
  canReach,
  daysUntilMigration,
  exchange,
  giftAmount,
  migrationDaysLeft,
} from '../engine/exchanges';
import type { GameState } from '../engine/state';
import { getLocale, t } from '../i18n';
import { costResources, createCostView } from './costView';
import { describeGift } from './describe';
import { button, h, hiddenSlot, slot, textSlot } from './dom';
import type { Act } from './forestTab';
import { formatNumber, formatPercent } from './format';

const num = (value: number): string => formatNumber(value, { locale: getLocale() });

/** Neighbours met through the migrants: an exchange each, trust, and a corridor. */
export function createExchangesTab(act: Act): {
  element: HTMLElement;
  render: (state: GameState) => void;
} {
  const status = h('p', { className: 'intro' });
  const setStatus = textSlot(status);
  const effects = h('p', { className: 'muted' });
  const setEffects = textSlot(effects);

  const neighbors = NEIGHBOR_IDS.map((id) => {
    const cost = createCostView(costResources(NEIGHBORS[id].wants));
    const trust = h('span', { className: 'card-count' });
    const gift = h('span', { className: 'card-effect' });
    const trade = button(
      { className: 'card', title: t(`neighbor.${id}.desc`) },
      [
        h('span', { className: 'card-head' }, [
          h('span', { className: 'card-name', text: t(`neighbor.${id}.name`) }),
          trust,
        ]),
        cost.element,
        gift,
      ],
      () => act((state) => exchange(state, id)),
    );
    const corridorCost = createCostView(costResources(CORRIDOR_COST));
    const corridor = button(
      { className: 'card' },
      [
        h('span', {
          className: 'card-name',
          text: t('exchange.corridor', { name: t(`neighbor.${id}.name`) }),
        }),
        corridorCost.element,
        h('span', { className: 'card-effect', text: t('exchange.corridor.effect') }),
      ],
      () => act((state) => buildCorridor(state, id)),
    );
    return {
      id,
      cost,
      corridorCost,
      setTrust: textSlot(trust),
      setGift: textSlot(gift),
      setTradeDisabled: slot((disabled: boolean) => {
        trade.disabled = disabled;
      }),
      setCorridorHidden: hiddenSlot(corridor),
      setCorridorDisabled: slot((disabled: boolean) => {
        corridor.disabled = disabled;
      }),
      elements: [trade, corridor],
    };
  });

  const element = h('div', {}, [
    h('p', {
      className: 'muted intro',
      text: t('exchanges.intro', {
        from: num(TRUST_BONUS_FROM),
        percent: formatPercent(TRUST_BONUS, { locale: getLocale() }),
      }),
    }),
    status,
    effects,
    h(
      'div',
      { className: 'cards' },
      neighbors.flatMap((neighbor) => neighbor.elements),
    ),
  ]);

  return {
    element,
    render(state) {
      const here = migrationDaysLeft(state);
      setStatus(
        here > 0
          ? t('exchanges.here', { days: num(here) })
          : t('exchanges.away', { days: num(daysUntilMigration(state)) }),
      );
      const { nitrogenDays, silt, nestBoxes } = state.exchanges;
      const parts: string[] = [];
      if (nitrogenDays > 0) {
        parts.push(t('exchanges.nitrogen', { days: num(Math.ceil(nitrogenDays)) }));
      }
      if (silt > 0) {
        parts.push(
          t('exchanges.silt', { amount: num(Math.min(SILT_MAX, silt)), max: num(SILT_MAX) }),
        );
      }
      if (nestBoxes >= 1) {
        parts.push(
          t('exchanges.nestBoxes', {
            amount: num(Math.min(NEST_BOXES_MAX, Math.floor(nestBoxes))),
            max: num(NEST_BOXES_MAX),
          }),
        );
      }
      setEffects(parts.join(' · '));
      for (const neighbor of neighbors) {
        const affordable = neighbor.cost.update(state, NEIGHBORS[neighbor.id].wants);
        neighbor.setTradeDisabled(!affordable || !canReach(state, neighbor.id));
        neighbor.setTrust(
          t('exchange.trust', {
            value: num(Math.round(state.exchanges.trust[neighbor.id])),
            max: num(TRUST_MAX),
          }),
        );
        neighbor.setGift(describeGift(neighbor.id, giftAmount(state, neighbor.id)));
        const built = state.exchanges.corridors.includes(neighbor.id);
        neighbor.setCorridorHidden(built);
        if (!built) {
          neighbor.setCorridorDisabled(!neighbor.corridorCost.update(state, CORRIDOR_COST));
        }
      }
    },
  };
}

export const isExchangesOpen = areExchangesUnlocked;
