import { describe, expect, it } from 'vitest';
import { PLANTS } from '../data/plants';
import {
  ASH_BIOMASS_PER_POINT,
  ASH_BIOMASS_THRESHOLD,
  ASH_PRODUCTION_BONUS,
  DORMANT_SEED_BONUS,
  FERTILE_SOIL_LICHENS,
  PERKS,
  SOIL_BANK_PLANT,
  SOIL_BANK_SEEDLINGS,
  SOIL_BANK_SHARE,
} from '../data/prestige';
import { RESOURCES } from '../data/resources';
import { discover, plant } from './actions';
import { getNiches } from './habitat';
import { buyPerk, burn, canBurn, getBiomass, getFireGains } from './prestige';
import { getCaps, getProduction } from './production';
import type { GameState } from './state';
import { makeState } from './testing';

const ERA_IV = [
  'symbiosis',
  'rooting',
  'flowering',
  'pollination',
  'dispersal',
  'fruiting',
  'lignification',
] as const;

describe('the Fire', () => {
  const forest = makeState({
    plants: { grass: 50, oak: 150, birch: 20, hazel: 30 },
    animals: { earthworm: 10, bee: 10, tit: 10, fox: 2 },
    discoveries: ERA_IV,
    resources: { seeds: 500 },
  });

  it('needs Era IV', () => {
    expect(canBurn(makeState())).toBe(false);
    expect(canBurn(forest)).toBe(true);
  });

  it('turns biomass into Ash and diversity into dormant seeds', () => {
    const gains = getFireGains(forest);
    expect(gains.biomass).toBeCloseTo(getBiomass(forest));
    expect(gains.ash).toBe(
      Math.floor((gains.biomass - ASH_BIOMASS_THRESHOLD) / ASH_BIOMASS_PER_POINT),
    );
    // 4 living plants and 4 animals: 8 species, under the threshold of 10.
    expect(gains.species).toBe(8);
    expect(gains.dormantSeeds).toBe(0);
  });

  it('doubles the Ash with Pyrophytia', () => {
    const ready = { ...forest, discoveries: [...ERA_IV, 'pyrophytia'] as const };
    expect(getFireGains(ready).ash).toBe(2 * getFireGains(forest).ash);
  });

  it('starts again from bare ground, keeping the legacy', () => {
    const gains = getFireGains(forest);
    const reborn = burn(forest);
    expect(reborn.days).toBe(0);
    expect(reborn.plants.oak).toBe(0);
    expect(reborn.discoveries).toEqual([]);
    expect(reborn.legacy.ash).toBe(gains.ash);
    expect(reborn.legacy.fires).toBe(1);
    expect(reborn.legacy.notebook).toContain('oak');
    expect(reborn.events.at(-1)).toMatchObject({ kind: 'fire', ash: gains.ash });
  });

  it('makes every later run produce more', () => {
    const plain = makeState({ plants: { grass: 10 } });
    const withAsh = { ...plain, legacy: { ...plain.legacy, ash: 50 } };
    expect(getProduction(withAsh).rates.sap).toBeCloseTo(
      getProduction(plain).rates.sap * (1 + 50 * ASH_PRODUCTION_BONUS),
    );
  });
});

describe('the seed bank', () => {
  const rich = {
    ...makeState({ discoveries: ERA_IV }),
    legacy: { ...makeState().legacy, dormantSeeds: 20 },
  };

  it('sells advantages for dormant seeds, up to their level cap', () => {
    const bought = buyPerk(rich, 'fertileSoil');
    expect(bought.legacy.dormantSeeds).toBe(20 - PERKS.fertileSoil.cost);
    expect(bought.legacy.perks.fertileSoil).toBe(1);
    expect(buyPerk(bought, 'fertileSoil')).toBe(bought);
  });

  it('gives their head start at once when bought', () => {
    const now = buyPerk(buyPerk(rich, 'fertileSoil'), 'lichenMemory');
    expect(now.plants.lichen).toBe(FERTILE_SOIL_LICHENS);
    expect(now.discoveries).toEqual(expect.arrayContaining(['symbiosis', 'rooting', 'flowering']));
  });

  it('applies them to the next run', () => {
    let state = rich;
    for (const id of ['fertileSoil', 'lichenMemory', 'deepRoots'] as const) {
      state = buyPerk(state, id);
    }
    const reborn = burn(state);
    expect(reborn.plants.lichen).toBe(FERTILE_SOIL_LICHENS);
    expect(reborn.discoveries).toEqual(['symbiosis', 'rooting', 'flowering']);
    expect(getCaps(reborn).water).toBeCloseTo(RESOURCES.water.baseCap * 1.1);
  });
});

describe('Era V and VI', () => {
  it('turns an old oak into a mother tree that feeds every tree', () => {
    const state = makeState({
      plants: { oak: 5, birch: 5 },
      old: { oak: 1 },
      resources: { spores: 500 },
      discoveries: ['mycorrhizae', 'canopy', 'motherTrees'],
    });
    const next = plant(state, 'motherTree');
    expect(next.plants.oak).toBe(4);
    expect(next.old.oak).toBe(0);
    expect(next.plants.motherTree).toBe(1);
    expect(getProduction(next).modifiers.trees).toBeCloseTo(1 + PLANTS.motherTree.treeBonus);
    // No old oak left: no second one.
    expect(plant(next, 'motherTree')).toBe(next);
  });

  it('gives wolves a territory for every 20 trees', () => {
    expect(getNiches(makeState({ plants: { oak: 45 } })).territory).toBe(2);
  });

  it('opens clearings where trees fall', () => {
    expect(getNiches({ ...makeState(), clearings: 3.7 }).clearing).toBe(3);
  });

  it('makes fireflies glow in summer only', () => {
    const night = makeState({
      plants: { pond: 5 },
      animals: { firefly: 5 },
      assignments: { firefly: 5 },
    });
    expect(getProduction(night).rates.glow).toBe(0);
    const summer = { ...night, days: 100 };
    expect(getProduction(summer).rates.glow).toBeGreaterThan(0);
  });
});

describe('dormant seeds kept unspent', () => {
  it('add to all production, and stop once spent', () => {
    const state = makeState({ plants: { lichen: 10 } });
    const withSeeds = (seeds: number) => ({
      ...state,
      legacy: { ...state.legacy, dormantSeeds: seeds },
    });
    const humus = (s: ReturnType<typeof withSeeds>) => getProduction(s).rates.humus;
    expect(humus(state)).toBeGreaterThan(0);
    expect(humus(withSeeds(40))).toBeCloseTo(humus(state) * (1 + DORMANT_SEED_BONUS * 40));
    const spent = buyPerk(withSeeds(40), 'controlledFires');
    expect(spent.legacy.dormantSeeds).toBe(40 - PERKS.controlledFires.cost);
    expect(humus(spent)).toBeCloseTo(
      humus(state) * (1 + DORMANT_SEED_BONUS * spent.legacy.dormantSeeds),
    );
  });
});

describe('the soil bank', () => {
  const ready = makeState({ discoveries: ERA_IV, resources: { spores: 20000 } });
  const banked: GameState = {
    ...ready,
    legacy: { ...ready.legacy, perks: { ...ready.legacy.perks, soilBank: 1 } },
  };
  const sprouted = (state: GameState): number =>
    state.seedlings.filter((seedling) => seedling.plant === SOIL_BANK_PLANT).length;

  it('sprouts seedlings of its tree as soon as that tree can be planted', () => {
    const next = discover(banked, 'canopy');
    expect(next.discoveries).toContain('canopy');
    expect(sprouted(next)).toBe(SOIL_BANK_SEEDLINGS);
    expect(next.events.at(-1)).toMatchObject({
      kind: 'soilBank',
      plant: SOIL_BANK_PLANT,
      count: SOIL_BANK_SEEDLINGS,
    });
    expect(sprouted(discover(ready, 'canopy'))).toBe(0);
  });

  it('waits for that tree, and does not choose it under a single-tree trial', () => {
    expect(sprouted(discover(banked, 'migration'))).toBe(0);
    expect(sprouted(discover({ ...banked, trial: 'monoculture' }, 'canopy'))).toBe(0);
  });

  it('also keeps a share of the Seeds through the Fire, within the starting storage', () => {
    const forest = makeState({
      plants: { oak: 150 },
      discoveries: ERA_IV,
      resources: { seeds: 500 },
    });
    const kept = { ...forest, legacy: { ...forest.legacy, perks: banked.legacy.perks } };
    const bare = burn(forest).resources.seeds;
    expect(burn(kept).resources.seeds).toBe(bare + Math.floor(500 * SOIL_BANK_SHARE));
    const rich = { ...kept, resources: { ...kept.resources, seeds: 1e6 } };
    expect(burn(rich).resources.seeds).toBe(getCaps(burn(rich)).seeds);
  });
});
