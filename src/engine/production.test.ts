import { describe, expect, it } from 'vitest';
import {
  BASE_RAIN_PER_SECOND,
  SEASON_PRODUCTION_MULTIPLIER,
  SEASON_RAIN_MULTIPLIER,
} from '../data/climate';
import { DISCOVERIES } from '../data/discoveries';
import { MAX_HUMUS_PENALTY, SHADE_BASE } from '../data/forest';
import {
  DEADWOOD_NITROGEN,
  DROPPINGS_NITROGEN,
  NITROGEN_STARVED_GROWTH,
  NITROGEN_TO_GROW,
  SATURATION_PRODUCTION,
  SATURATION_SHARE,
} from '../data/nitrogen';
import { PLANTS } from '../data/plants';
import { RESOURCES } from '../data/resources';
import { SPECIES } from '../data/species';
import { DROUGHT_PRODUCTION } from '../data/threats';
import { DAYS_PER_SEASON, SECONDS_PER_DAY } from '../data/time';
import { TRIALS } from '../data/trials';
import { getCaps, getProduction, getRates, nitrogenToGrow } from './production';
import type { GameState } from './state';
import { makeState } from './testing';

const springSap = SEASON_PRODUCTION_MULTIPLIER.sap?.spring ?? 1;

describe('getRates', () => {
  it('starts with rain only', () => {
    const rates = getRates(makeState());
    expect(rates.water).toBeCloseTo(BASE_RAIN_PER_SECOND * SEASON_RAIN_MULTIPLIER.spring);
    expect(rates.sap).toBe(0);
  });

  it('makes adult grass produce sap, scaled by the season', () => {
    const rates = getRates(makeState({ plants: { grass: 4 } }));
    expect(rates.sap).toBeCloseTo(4 * (PLANTS.grass.produces.sap ?? 0) * springSap);
  });

  it('uses the winter multiplier in winter', () => {
    const winter = getRates(makeState({ plants: { grass: 4 }, days: 3 * DAYS_PER_SEASON }));
    expect(winter.sap).toBeCloseTo(
      4 * (PLANTS.grass.produces.sap ?? 0) * (SEASON_PRODUCTION_MULTIPLIER.sap?.winter ?? 1),
    );
  });

  it('subtracts what plants drink from the water rate', () => {
    const rates = getRates(makeState({ plants: { grass: 4 } }));
    const rain = BASE_RAIN_PER_SECOND * SEASON_RAIN_MULTIPLIER.spring;
    expect(rates.water).toBeCloseTo(rain - 4 * PLANTS.grass.drinks);
  });

  it('adds the clover nitrogen bonus to sap', () => {
    const rates = getRates(makeState({ plants: { grass: 4, clover: 2 } }));
    const bonus = 1 + 2 * PLANTS.clover.sapBonus;
    expect(rates.sap).toBeCloseTo(4 * (PLANTS.grass.produces.sap ?? 0) * springSap * bonus);
  });
});

describe('water shortage', () => {
  // 40 grass drink 2/s against 0.3/s of summer rain.
  const dry = makeState({ plants: { grass: 40 }, resources: { water: 0 }, days: DAYS_PER_SEASON });

  it('only gives thirsty plants the share of water that comes in', () => {
    const { modifiers } = getProduction(dry);
    const rain = BASE_RAIN_PER_SECOND * SEASON_RAIN_MULTIPLIER.summer;
    expect(modifiers.waterSupply).toBeCloseTo(rain / (40 * PLANTS.grass.drinks));
  });

  it('slows their production, halves it for the summer drought, and keeps water at zero', () => {
    const { modifiers, rates } = getProduction(dry);
    expect(modifiers.drought).toBe(true);
    const fullSap =
      DROUGHT_PRODUCTION *
      40 *
      (PLANTS.grass.produces.sap ?? 0) *
      (SEASON_PRODUCTION_MULTIPLIER.sap?.summer ?? 1);
    expect(rates.sap).toBeCloseTo(fullSap * modifiers.waterSupply);
    expect(rates.water).toBeCloseTo(0);
  });

  it('does not apply while water is in stock', () => {
    const wet = { ...dry, resources: { ...dry.resources, water: 10 } };
    expect(getProduction(wet).modifiers.waterSupply).toBe(1);
  });
});

describe('getCaps', () => {
  it('adds the storage of adult plants', () => {
    const caps = getCaps(makeState({ plants: { moss: 3 } }));
    expect(caps.water).toBe(RESOURCES.water.baseCap + 3 * (PLANTS.moss.storage.water ?? 0));
  });

  it('applies discovery multipliers', () => {
    const state = { ...makeState(), discoveries: ['symbiosis', 'rooting'] as const };
    expect(getCaps(state).sap).toBe(RESOURCES.sap.baseCap * 2);
  });
});

describe('nitrogen', () => {
  // Nitrogen takes no part in the game before Symbiosis.
  const revealed = (overrides: Parameters<typeof makeState>[0] = {}): GameState =>
    makeState({ discoveries: ['symbiosis'], ...overrides });
  const nitrogenOf = (state: GameState, source: string): number =>
    getProduction(state).lines.nitrogen.find((line) => line.source === source)?.amount ?? 0;
  const perClover = PLANTS.clover.produces.nitrogen ?? 0;

  it('is stored up to a base, plus a little per clover and more per tree', () => {
    const caps = getCaps(revealed({ plants: { clover: 2, oak: 3 } }));
    expect(caps.nitrogen).toBe(
      RESOURCES.nitrogen.baseCap +
        2 * (PLANTS.clover.storage.nitrogen ?? 0) +
        3 * (PLANTS.oak.storage.nitrogen ?? 0),
    );
    expect(PLANTS.clover.storage.nitrogen).toBe(5);
    expect(PLANTS.oak.storage.nitrogen).toBe(10);
  });

  it('is fixed by clover, less and less as the soil fills up', () => {
    const empty = revealed({ plants: { clover: 2 } });
    expect(nitrogenOf(empty, 'clover')).toBeCloseTo(2 * perClover, 8);
    const half = revealed({
      plants: { clover: 2 },
      resources: { nitrogen: getCaps(empty).nitrogen / 2 },
    });
    expect(getProduction(half).modifiers.fixation).toBeCloseTo(0.5, 8);
    expect(nitrogenOf(half, 'clover')).toBeCloseTo(perClover, 8);
    const full = revealed({ plants: { clover: 2 }, resources: { nitrogen: 1e6 } });
    expect(nitrogenOf(full, 'clover')).toBe(0);
  });

  it('is fixed less under the canopy, like any sun plant', () => {
    const shaded = revealed({ plants: { clover: 2, oak: 4 } });
    const { canopy } = getProduction(shaded).modifiers;
    expect(canopy).toBeGreaterThan(0);
    expect(nitrogenOf(shaded, 'clover')).toBeCloseTo(2 * perClover * (1 - canopy), 8);
  });

  it('comes from lichens, and from fungi in the shade', () => {
    const state = revealed({ plants: { lichen: 3, fungi: 2 } });
    expect(nitrogenOf(state, 'lichen')).toBeCloseTo(3 * (PLANTS.lichen.produces.nitrogen ?? 0), 8);
    expect(nitrogenOf(state, 'fungi')).toBeCloseTo(
      2 * (PLANTS.fungi.produces.nitrogen ?? 0) * SHADE_BASE,
      8,
    );
  });

  it('comes from fed earthworms, and from the droppings of other animals', () => {
    const state = revealed({
      animals: { earthworm: 10, ant: 4 },
      resources: { litter: 1000, nectar: 1000 },
    });
    const { fed } = getProduction(state);
    expect(nitrogenOf(state, 'earthworm')).toBeCloseTo(
      10 * fed.earthworm * (SPECIES.earthworm.produces.nitrogen ?? 0),
      8,
    );
    const droppings = getProduction(state).lines.nitrogen.find((l) => l.source === 'droppings');
    expect(droppings?.count).toBe(4);
    expect(droppings?.amount).toBeCloseTo(4 * fed.ant * DROPPINGS_NITROGEN, 8);
  });

  it('comes back from dead wood as it rots', () => {
    const state = revealed({ resources: { deadwood: 100 } });
    expect(nitrogenOf(state, 'rotting')).toBeCloseTo(
      ((100 * RESOURCES.deadwood.decayPerDay) / SECONDS_PER_DAY) * DEADWOOD_NITROGEN,
      8,
    );
  });

  it('stops coming from decomposers in a drought, but clover still fixes it', () => {
    const dry = revealed({
      plants: { fungi: 2, clover: 2, grass: 40 },
      animals: { earthworm: 10 },
      resources: { water: 0, deadwood: 100, litter: 1000 },
      days: DAYS_PER_SEASON,
    });
    const { modifiers } = getProduction(dry);
    expect(modifiers.drought).toBe(true);
    expect(modifiers.decomposition).toBe(0);
    expect(nitrogenOf(dry, 'fungi')).toBe(0);
    expect(nitrogenOf(dry, 'earthworm')).toBe(0);
    expect(nitrogenOf(dry, 'rotting')).toBe(0);
    expect(nitrogenOf(dry, 'clover')).toBeGreaterThan(0);
  });

  it('comes slower from decomposers under acid pine litter, as Humus does', () => {
    const pines = revealed({ plants: { pine: 4 }, resources: { deadwood: 100 } });
    const acid = Math.max(1 - MAX_HUMUS_PENALTY, 1 - 4 * PLANTS.pine.humusPenalty);
    expect(acid).toBeLessThan(1);
    expect(getProduction(pines).modifiers.decomposition).toBeCloseTo(acid, 8);
    expect(nitrogenOf(pines, 'rotting')).toBeCloseTo(
      ((100 * RESOURCES.deadwood.decayPerDay) / SECONDS_PER_DAY) * DEADWOOD_NITROGEN * acid,
      8,
    );
  });

  it('is halved by the poor soil trial', () => {
    const state = revealed({ plants: { clover: 2 } });
    expect(TRIALS.poorSoil.nitrogen).toBe(0.5);
    expect(nitrogenOf({ ...state, trial: 'poorSoil' }, 'clover')).toBeCloseTo(
      nitrogenOf(state, 'clover') * TRIALS.poorSoil.nitrogen,
      8,
    );
  });
});

describe('nitrogen for seedlings', () => {
  const oakNeed = NITROGEN_TO_GROW.oak ?? 0;
  const oakPerSecond = oakNeed / PLANTS.oak.growthDays / SECONDS_PER_DAY;
  const withOak = (overrides: Parameters<typeof makeState>[0] = {}): GameState => ({
    ...makeState({ discoveries: ['symbiosis'], ...overrides }),
    seedlings: [{ plant: 'oak', daysLeft: PLANTS.oak.growthDays }],
  });
  const seedlingLine = (state: GameState) =>
    getProduction(state).lines.nitrogen.find((line) => line.source === 'seedlings');

  it('takes no part in the game before Symbiosis', () => {
    const early = { ...withOak({ plants: { lichen: 3 } }), discoveries: [] };
    expect(getRates(early).nitrogen).toBe(0);
    expect(getProduction(early).lines.nitrogen).toEqual([]);
    expect(getProduction(early).modifiers.nitrogenGrowth).toBe(1);
  });

  it('is taken by growing seedlings, spread over their growth', () => {
    const line = seedlingLine(withOak({ resources: { nitrogen: 50 } }));
    expect(line?.count).toBe(1);
    expect(line?.amount).toBeCloseTo(-oakPerSecond, 10);
    expect(oakNeed * PLANTS.oak.growthDays).toBeGreaterThan(0);
  });

  it('is not taken by seedlings that need none, nor in winter', () => {
    const grass: GameState = {
      ...withOak({ resources: { nitrogen: 50 } }),
      seedlings: [{ plant: 'grass', daysLeft: 5 }],
    };
    expect(seedlingLine(grass)).toBeUndefined();
    expect(seedlingLine(withOak({ resources: { nitrogen: 50 }, days: 3 * DAYS_PER_SEASON }))).toBe(
      undefined,
    );
  });

  it('is needed less by tree seedlings with Mycorrhizae', () => {
    const linked = withOak({
      resources: { nitrogen: 50 },
      discoveries: ['symbiosis', 'mycorrhizae'],
    });
    expect(nitrogenToGrow(linked, 'oak')).toBeCloseTo(
      oakNeed * (DISCOVERIES.mycorrhizae.treeSeedlingNitrogen ?? 1),
      10,
    );
    expect(seedlingLine(linked)?.amount).toBeCloseTo(-oakPerSecond * 0.75, 10);
    expect(nitrogenToGrow(linked, 'flowers')).toBe(NITROGEN_TO_GROW.flowers);
  });

  it('is shared when the stock is empty, and seedlings grow slower', () => {
    const empty = withOak({ plants: { lichen: 4 }, resources: { nitrogen: 0 } });
    const income = 4 * (PLANTS.lichen.produces.nitrogen ?? 0);
    const share = income / oakPerSecond;
    expect(share).toBeLessThan(1);
    const { modifiers } = getProduction(empty);
    expect(modifiers.nitrogenSupply).toBeCloseTo(share, 8);
    expect(modifiers.nitrogenGrowth).toBeCloseTo(
      NITROGEN_STARVED_GROWTH + (1 - NITROGEN_STARVED_GROWTH) * share,
      8,
    );
    expect(seedlingLine(empty)?.amount).toBeCloseTo(-income, 10);
    expect(getRates(empty).nitrogen).toBeCloseTo(0, 10);
  });
});

describe('saturated soil', () => {
  const soil = (nitrogen: number): GameState =>
    makeState({
      discoveries: ['symbiosis'],
      plants: { lichen: 4, moss: 2, grass: 3 },
      resources: { nitrogen },
    });
  const cap = getCaps(soil(0)).nitrogen;
  const sourceOf = (state: GameState, resource: 'spores' | 'water' | 'sap', source: string) =>
    getProduction(state).lines[resource].find((line) => line.source === source)?.amount ?? 0;

  it('halves lichens and mosses above 90% of the Nitrogen storage', () => {
    expect(SATURATION_SHARE).toBe(0.9);
    const rich = soil(cap * 0.89);
    const saturated = soil(cap * 0.95);
    expect(getProduction(rich).modifiers.saturated).toBe(false);
    expect(getProduction(saturated).modifiers.saturated).toBe(true);
    expect(sourceOf(saturated, 'spores', 'lichen')).toBeCloseTo(
      sourceOf(rich, 'spores', 'lichen') * SATURATION_PRODUCTION,
      10,
    );
    expect(sourceOf(saturated, 'water', 'moss')).toBeCloseTo(
      sourceOf(rich, 'water', 'moss') * SATURATION_PRODUCTION,
      10,
    );
  });

  it('spares the other plants', () => {
    expect(sourceOf(soil(cap * 0.95), 'sap', 'grass')).toBeCloseTo(
      sourceOf(soil(cap * 0.89), 'sap', 'grass'),
      10,
    );
  });

  it('cannot happen before Nitrogen is revealed', () => {
    const early = { ...soil(cap), discoveries: [] };
    expect(getProduction(early).modifiers.saturated).toBe(false);
  });
});
