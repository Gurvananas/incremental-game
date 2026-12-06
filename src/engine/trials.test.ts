import { describe, expect, it } from 'vitest';
import { BASE_RAIN_PER_SECOND, SEASON_RAIN_MULTIPLIER } from '../data/climate';
import { DISCOVERY_IDS } from '../data/discoveries';
import { ASH_PRODUCTION_BONUS, EARLY_SPIRIT_DISCOVERY, TRIAL_ASH_SHARE } from '../data/prestige';
import { TRIALS, TRIAL_DORMANT_SEEDS } from '../data/trials';
import { discover, plant } from './actions';
import { ashAgeing, burn, buyPerk, canStartTrial } from './prestige';
import { getCapacity, getNiches } from './habitat';
import { getProduction } from './production';
import { deserialize, serialize } from './save';
import type { GameState } from './state';
import { makeState } from './testing';
import { isPlantUnlocked, isSpeciesUnlocked } from './unlocks';

/** A forest in Era IV with controlled fires bought. */
function readyToBurn(perks: Partial<GameState['legacy']['perks']> = {}): GameState {
  const state = makeState({ discoveries: DISCOVERY_IDS.slice(0, 9) });
  return {
    ...state,
    legacy: { ...state.legacy, perks: { ...state.legacy.perks, controlledFires: 1, ...perks } },
  };
}

const rainOf = (state: GameState): number =>
  getProduction(state).lines.water.find((line) => line.source === 'rain')?.amount ?? 0;

describe('trials', () => {
  it('need controlled fires', () => {
    const state = makeState({ discoveries: DISCOVERY_IDS.slice(0, 9) });
    expect(canStartTrial(state, 'poorSoil')).toBe(false);
    expect(burn(state, 'poorSoil')).toBe(state);
    expect(canStartTrial(readyToBurn(), 'poorSoil')).toBe(true);
  });

  it('a Fire into a trial starts the next forest under its constraint', () => {
    const next = burn(readyToBurn(), 'eternalDrought');
    expect(next.trial).toBe('eternalDrought');
    expect(next.legacy.fires).toBe(1);
    expect(rainOf(next)).toBeCloseTo(
      BASE_RAIN_PER_SECOND * SEASON_RAIN_MULTIPLIER.spring * TRIALS.eternalDrought.water,
    );
    // A plain Fire ends it.
    expect(burn({ ...next, discoveries: DISCOVERY_IDS.slice(0, 9) }).trial).toBeNull();
  });

  it('silent spring keeps pollinators away, no predators keeps foxes and wolves away', () => {
    const quiet = {
      ...makeState({ discoveries: ['pollination'] }),
      trial: 'silentSpring' as const,
    };
    expect(isSpeciesUnlocked(quiet, 'bee')).toBe(false);
    const free = makeState({ discoveries: ['predation'] });
    expect(isSpeciesUnlocked(free, 'fox')).toBe(true);
    expect(isSpeciesUnlocked({ ...free, trial: 'noPredators' }, 'fox')).toBe(false);
  });

  it('eternal drought cuts all Water, from moss as well as rain', () => {
    const state = makeState({ plants: { moss: 10 } });
    const dry: GameState = { ...state, trial: 'eternalDrought' };
    const fromMoss = (s: GameState): number =>
      getProduction(s).lines.water.find((line) => line.source === 'moss')?.amount ?? 0;
    expect(fromMoss(state)).toBeGreaterThan(0);
    expect(fromMoss(dry)).toBeCloseTo(fromMoss(state) * TRIALS.eternalDrought.water);
  });

  it('no predators: rabbits take every free grassland niche', () => {
    const state = makeState({ plants: { grass: 20 }, discoveries: ['foodChain'] });
    const free = { ...state, assignments: { ...state.assignments, rabbit: 2 } };
    const grassland = getNiches(free).grassland;
    expect(grassland).toBeGreaterThan(2);
    expect(getCapacity(free, 'rabbit')).toBe(2);
    expect(getCapacity({ ...free, trial: 'noPredators' }, 'rabbit')).toBe(grassland);
    expect(getCapacity({ ...free, trial: 'poorSoil' }, 'rabbit')).toBe(2);
  });

  it('Ash only works at a share during a trial, for production and ageing', () => {
    const state = makeState({ plants: { lichen: 10 } });
    const ashen = { ...state, legacy: { ...state.legacy, ash: 100 } };
    const inTrial: GameState = { ...ashen, trial: 'poorSoil' };
    const lichenHumus = (s: GameState): number =>
      getProduction(s).lines.humus.find((line) => line.source === 'lichen')?.amount ?? 0;
    expect(lichenHumus(ashen)).toBeCloseTo(lichenHumus(state) * (1 + ASH_PRODUCTION_BONUS * 100));
    expect(lichenHumus(inTrial)).toBeCloseTo(
      lichenHumus(state) *
        TRIALS.poorSoil.humus *
        (1 + ASH_PRODUCTION_BONUS * 100 * TRIAL_ASH_SHARE),
    );
    expect(ashAgeing(inTrial, 'oak') - 1).toBeCloseTo(
      (ashAgeing(ashen, 'oak') - 1) * TRIAL_ASH_SHARE,
    );
  });

  it('poor soil halves Humus', () => {
    const state = makeState({ plants: { lichen: 10 } });
    const poor: GameState = { ...state, trial: 'poorSoil' };
    expect(getProduction(poor).rates.humus).toBeCloseTo(
      getProduction(state).rates.humus * TRIALS.poorSoil.humus,
    );
  });

  it('monoculture: once one kind of tree grows, no other may be planted', () => {
    const state: GameState = {
      ...makeState({ discoveries: ['lignification'], resources: { seeds: 10000, humus: 1000 } }),
      trial: 'monoculture',
    };
    expect(isPlantUnlocked(state, 'pine')).toBe(true);
    const birch = plant(state, 'birch');
    expect(isPlantUnlocked(birch, 'pine')).toBe(false);
    expect(isPlantUnlocked(birch, 'birch')).toBe(true);
  });

  it('monoculture: pyrophytic pines do not come back, so the single tree stays a choice', () => {
    const forest = readyToBurn({ pyrophyticPines: 1 });
    const pines = { ...forest, plants: { ...forest.plants, pine: 100 } };
    expect(burn(pines).seedlings.some((s) => s.plant === 'pine')).toBe(true);
    expect(burn(pines, 'poorSoil').seedlings.some((s) => s.plant === 'pine')).toBe(true);
    const mono = burn(pines, 'monoculture');
    expect(mono.seedlings.some((s) => s.plant === 'pine')).toBe(false);
    expect(isPlantUnlocked({ ...mono, discoveries: ['lignification'] }, 'birch')).toBe(true);
  });

  it('is won on reaching Era V, for a lasting reward and dormant seeds', () => {
    const before = DISCOVERY_IDS.indexOf('canopy');
    const state: GameState = {
      ...makeState({
        discoveries: DISCOVERY_IDS.slice(0, before),
        resources: { spores: 100000 },
      }),
      trial: 'poorSoil',
    };
    const won = discover(state, 'canopy');
    expect(won.legacy.trials).toEqual(['poorSoil']);
    expect(won.legacy.dormantSeeds).toBe(TRIAL_DORMANT_SEEDS);
    expect(won.events.at(-1)?.kind).toBe('trialWon');
    // Won once: a later forest cannot run it again.
    expect(canStartTrial({ ...won, discoveries: DISCOVERY_IDS.slice(0, 9) }, 'poorSoil')).toBe(
      false,
    );
  });

  it('rewards last through the Fire: poor soil makes earthworms work harder', () => {
    const state = makeState({ animals: { earthworm: 10 }, resources: { litter: 100 } });
    const rewarded = { ...state, legacy: { ...state.legacy, trials: ['poorSoil' as const] } };
    const humus = (s: GameState) =>
      getProduction(s).lines.humus.find((line) => line.source === 'earthworm')?.amount ?? 0;
    expect(humus(rewarded)).toBeCloseTo(humus(state) * 1.25);
  });

  it('are kept in the save', () => {
    const next = burn(readyToBurn(), 'monoculture');
    const won = { ...next, legacy: { ...next.legacy, trials: ['poorSoil' as const] } };
    const loaded = deserialize(serialize(won, 0)).state;
    expect(loaded.trial).toBe('monoculture');
    expect(loaded.legacy.trials).toEqual(['poorSoil']);
  });
});

describe('early spirit', () => {
  it('gives Bioluminescence on reaching Era III', () => {
    const fruiting = DISCOVERY_IDS.indexOf('fruiting');
    const base = makeState({
      discoveries: DISCOVERY_IDS.slice(0, fruiting),
      resources: { spores: 1000 },
    });
    const state = {
      ...base,
      legacy: { ...base.legacy, perks: { ...base.legacy.perks, earlySpirit: 1 } },
    };
    expect(discover(state, 'fruiting').discoveries).toContain(EARLY_SPIRIT_DISCOVERY);
    expect(discover(base, 'fruiting').discoveries).not.toContain(EARLY_SPIRIT_DISCOVERY);
  });

  it('applies at once when bought in Era III or later', () => {
    const base = makeState({ discoveries: DISCOVERY_IDS.slice(0, 9) });
    const rich = { ...base, legacy: { ...base.legacy, dormantSeeds: 20 } };
    expect(buyPerk(rich, 'earlySpirit').discoveries).toContain(EARLY_SPIRIT_DISCOVERY);
  });
});
