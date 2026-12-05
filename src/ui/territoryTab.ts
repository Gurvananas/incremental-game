import { BIOMES, BIOME_COST, BIOME_IDS, type BiomeId } from '../data/territory';
import { NICHE_IDS } from '../data/niches';
import { colonize, getBiomeCost, isTerritoryUnlocked } from '../engine/territory';
import type { GameState } from '../engine/state';
import { getLocale, t } from '../i18n';
import { costResources, createCostView } from './costView';
import { nicheName } from './describe';
import { button, h, hiddenSlot, slot, textSlot } from './dom';
import type { Act } from './forestTab';
import { formatNumber } from './format';

/** What colonising a biome brings, numbers from the data. */
export function describeBiome(id: BiomeId): string {
  const locale = getLocale();
  const def = BIOMES[id];
  const niches = NICHE_IDS.filter((niche) => (def.niches[niche] ?? 0) > 0)
    .map((niche) => `${formatNumber(def.niches[niche] ?? 0, { locale })} ${nicheName(niche)}`)
    .join(', ');
  return t('biome.effect', { surface: formatNumber(def.surface, { locale }), niches });
}

/** Neighbouring lands to colonise. */
export function createTerritoryTab(act: Act): {
  element: HTMLElement;
  render: (state: GameState) => void;
} {
  const cards = BIOME_IDS.map((id) => {
    const cost = createCostView(costResources(BIOME_COST));
    const status = h('span', { className: 'card-count' });
    const element = button(
      { className: 'card', title: t(`neighbor.${id}.desc`) },
      [
        h('span', { className: 'card-head' }, [
          h('span', {
            className: 'card-name',
            text: t('territory.colonize', { name: t(`neighbor.${id}.name`) }),
          }),
          status,
        ]),
        cost.element,
        h('span', { className: 'card-effect', text: describeBiome(id) }),
      ],
      () => act((state) => colonize(state, id)),
    );
    return {
      id,
      cost,
      element,
      setStatus: textSlot(status),
      setCostHidden: hiddenSlot(cost.element),
      setDisabled: slot((disabled: boolean) => {
        element.disabled = disabled;
      }),
    };
  });
  const element = h('div', {}, [
    h('p', { className: 'muted intro', text: t('territory.intro') }),
    h(
      'div',
      { className: 'cards' },
      cards.map((card) => card.element),
    ),
  ]);
  return {
    element,
    render(state) {
      for (const card of cards) {
        const done = state.biomes.includes(card.id);
        card.setStatus(done ? t('territory.done') : '');
        card.setCostHidden(done);
        const affordable = !done && card.cost.update(state, getBiomeCost(state));
        card.setDisabled(done || !affordable);
      }
    },
  };
}

export const isTerritoryOpen = isTerritoryUnlocked;
