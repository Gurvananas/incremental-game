import { describe, expect, it } from 'vitest';
import {
  BASE_RAIN_PER_SECOND,
  SEASON_PRODUCTION_MULTIPLIER,
  SEASON_RAIN_MULTIPLIER,
} from '../data/climate';
import { MAX_HUMUS_PENALTY, SHADE_BASE } from '../data/forest';
import { DEADWOOD_NITROGEN, DROPPINGS_NITROGEN } from '../data/nitrogen';
import { PLANTS } from '../data/plants';
import { RESOURCES } from '../data/resources';
import { SPECIES } from '../data/species';
import { DROUGHT_PRODUCTION } from '../data/threats';
import { DAYS_PER_SEASON, SECONDS_PER_DAY } from '../data/time';
import { TRIALS } from '../data/trials';
import { getCaps, getProduction, getRates } from './production';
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
  const nitrogenOf = (state: GameState, source: string): number =>
    getProduction(state).lines.nitrogen.find((line) => line.source === source)?.amount ?? 0;
  const perClover = PLANTS.clover.produces.nitrogen ?? 0;

  it('is stored up to a base, plus a little per clover and more per tree', () => {
    const caps = getCaps(makeState({ plants: { clover: 2, oak: 3 } }));
    expect(caps.nitrogen).toBe(
      RESOURCES.nitrogen.baseCap +
        2 * (PLANTS.clover.storage.nitrogen ?? 0) +
        3 * (PLANTS.oak.storage.nitrogen ?? 0),
    );
    expect(PLANTS.clover.storage.nitrogen).toBe(5);
    expect(PLANTS.oak.storage.nitrogen).toBe(10);
  });

  it('is fixed by clover, less and less as the soil fills up', () => {
    const empty = makeState({ plants: { clover: 2 } });
    expect(nitrogenOf(empty, 'clover')).toBeCloseTo(2 * perClover);
    const half = makeState({
      plants: { clover: 2 },
      resources: { nitrogen: getCaps(empty).nitrogen / 2 },
    });
    expect(getProduction(half).modifiers.fixation).toBeCloseTo(0.5);
    expect(nitrogenOf(half, 'clover')).toBeCloseTo(perClover);
    const full = makeState({ plants: { clover: 2 }, resources: { nitrogen: 1e6 } });
    expect(nitrogenOf(full, 'clover')).toBe(0);
  });

  it('is fixed less under the canopy, like any sun plant', () => {
    const shaded = makeState({ plants: { clover: 2, oak: 4 } });
    const { canopy } = getProduction(shaded).modifiers;
    expect(canopy).toBeGreaterThan(0);
    expect(nitrogenOf(shaded, 'clover')).toBeCloseTo(2 * perClover * (1 - canopy));
  });

  it('comes from lichens, and from fungi in the shade', () => {
    const state = makeState({ plants: { lichen: 3, fungi: 2 } });
    expect(nitrogenOf(state, 'lichen')).toBeCloseTo(3 * (PLANTS.lichen.produces.nitrogen ?? 0));
    expect(nitrogenOf(state, 'fungi')).toBeCloseTo(
      2 * (PLANTS.fungi.produces.nitrogen ?? 0) * SHADE_BASE,
    );
  });

  it('comes from fed earthworms, and from the droppings of other animals', () => {
    const state = makeState({
      animals: { earthworm: 10, ant: 4 },
      resources: { litter: 1000, nectar: 1000 },
    });
    const { fed } = getProduction(state);
    expect(nitrogenOf(state, 'earthworm')).toBeCloseTo(
      10 * fed.earthworm * (SPECIES.earthworm.produces.nitrogen ?? 0),
    );
    const droppings = getProduction(state).lines.nitrogen.find((l) => l.source === 'droppings');
    expect(droppings?.count).toBe(4);
    expect(droppings?.amount).toBeCloseTo(4 * fed.ant * DROPPINGS_NITROGEN);
  });

  it('comes back from dead wood as it rots', () => {
    const state = makeState({ resources: { deadwood: 100 } });
    expect(nitrogenOf(state, 'rotting')).toBeCloseTo(
      ((100 * RESOURCES.deadwood.decayPerDay) / SECONDS_PER_DAY) * DEADWOOD_NITROGEN,
    );
  });

  it('stops coming from decomposers in a drought, but clover still fixes it', () => {
    const dry = makeState({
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
    const pines = makeState({ plants: { pine: 4 }, resources: { deadwood: 100 } });
    const acid = Math.max(1 - MAX_HUMUS_PENALTY, 1 - 4 * PLANTS.pine.humusPenalty);
    expect(acid).toBeLessThan(1);
    expect(getProduction(pines).modifiers.decomposition).toBeCloseTo(acid);
    expect(nitrogenOf(pines, 'rotting')).toBeCloseTo(
      ((100 * RESOURCES.deadwood.decayPerDay) / SECONDS_PER_DAY) * DEADWOOD_NITROGEN * acid,
    );
  });

  it('is halved by the poor soil trial', () => {
    const state = makeState({ plants: { clover: 2 } });
    expect(TRIALS.poorSoil.nitrogen).toBe(0.5);
    expect(nitrogenOf({ ...state, trial: 'poorSoil' }, 'clover')).toBeCloseTo(
      nitrogenOf(state, 'clover') * TRIALS.poorSoil.nitrogen,
    );
  });
});
