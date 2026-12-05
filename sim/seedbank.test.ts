import { describe, expect, it } from 'vitest';
import { PERKS } from '../src/data/prestige';
import { createInitialState } from '../src/engine/state';
import { VARIANTS, variantCost, withVariant } from './seedbank';

describe('seed bank variants', () => {
  it('cost each level of their advantage', () => {
    expect(variantCost({ perk: null, levels: 0 })).toBe(0);
    expect(variantCost({ perk: 'deepRoots', levels: 5 })).toBe(5 * PERKS.deepRoots.cost);
  });

  it('buy exactly the advantage and leave no dormant seed', () => {
    const reborn = createInitialState(1);
    const rich = { ...reborn, legacy: { ...reborn.legacy, dormantSeeds: 40 } };
    for (const variant of VARIANTS) {
      const state = withVariant(rich, variant);
      expect(state.legacy.dormantSeeds).toBe(0);
      const bought = Object.entries(state.legacy.perks).filter(([, level]) => level > 0);
      expect(bought).toEqual(variant.perk === null ? [] : [[variant.perk, variant.levels]]);
    }
  });

  it('applies head starts as a purchase does', () => {
    const state = withVariant(createInitialState(1), { perk: 'fertileSoil', levels: 1 });
    expect(state.plants.lichen).toBeGreaterThan(0);
  });
});
