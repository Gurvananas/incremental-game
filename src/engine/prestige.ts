import { DISCOVERIES, DISCOVERY_IDS } from '../data/discoveries';
import { PLANTS, PLANT_IDS, type PlantId } from '../data/plants';
import {
  ASH_AGEING_PER_POINT,
  ASH_AGEING_PLANTS,
  ASH_BIOMASS_PER_POINT,
  ASH_BIOMASS_THRESHOLD,
  DORMANT_SPECIES_THRESHOLD,
  FERTILE_SOIL_AGEING_ASH,
  FERTILE_SOIL_HUMUS,
  FERTILE_SOIL_LICHENS,
  FIRE_MIN_ERA,
  LICHEN_MEMORY_DISCOVERIES,
  PERK_IDS,
  PERKS,
  PYROPHYTIC_PINES_SHARE,
  SOIL_BANK_PLANT,
  SOIL_BANK_SEEDLINGS,
  SOIL_BANK_SHARE,
  type PerkId,
} from '../data/prestige';
import { RESOURCE_IDS, type ResourceId } from '../data/resources';
import { SPECIES_IDS } from '../data/species';
import { getCaps } from './production';
import { nextRandom } from './rng';
import { createInitialState, type GameState, type Legacy, type Seedling } from './state';
import { afterProgress, ashShare } from './trials';
import { getEra, isPlantUnlocked } from './unlocks';
import { TRIALS, type TrialId } from '../data/trials';

/** Biomass: the weight of every living plantation (an herb 0.1, a birch 10, an oak 50...). */
export function getBiomass(state: GameState): number {
  return PLANT_IDS.reduce((sum, id) => sum + state.plants[id] * PLANTS[id].biomass, 0);
}

/** Plants with at least one adult and animals with at least one individual. */
export function livingSpecies(state: GameState): string[] {
  return [
    ...PLANT_IDS.filter((id) => state.plants[id] > 0 && PLANTS[id].biomass > 0),
    ...SPECIES_IDS.filter((id) => state.animals[id] >= 1),
  ];
}

/**
 * Ash feeds the soil: how much faster a tree of this kind grows old (1 = no change).
 * Fertile soil ages these trees at least as fast as some Ash would. Both work at the
 * trial's share during a trial.
 */
export function ashAgeing(state: GameState, plant: PlantId): number {
  if (!ASH_AGEING_PLANTS.includes(plant)) {
    return 1;
  }
  const floor = state.legacy.perks.fertileSoil > 0 ? FERTILE_SOIL_AGEING_ASH : 0;
  return 1 + ASH_AGEING_PER_POINT * ashShare(state) * Math.max(state.legacy.ash, floor);
}

export interface FireGains {
  readonly biomass: number;
  readonly species: number;
  readonly ash: number;
  readonly dormantSeeds: number;
}

export function getFireGains(state: GameState): FireGains {
  const biomass = getBiomass(state);
  const species = livingSpecies(state).length;
  const multiplier = state.discoveries.reduce(
    (product, id) => product * (DISCOVERIES[id].ashMultiplier ?? 1),
    1,
  );
  return {
    biomass,
    species,
    ash:
      Math.max(0, Math.floor((biomass - ASH_BIOMASS_THRESHOLD) / ASH_BIOMASS_PER_POINT)) *
      multiplier,
    dormantSeeds: Math.max(0, species - DORMANT_SPECIES_THRESHOLD),
  };
}

export function canBurn(state: GameState): boolean {
  return getEra(state) >= FIRE_MIN_ERA;
}

/** Keeps every resource within its storage cap. */
function withinCaps(state: GameState): GameState {
  const caps = getCaps(state);
  const resources = { ...state.resources } as Record<ResourceId, number>;
  for (const resource of RESOURCE_IDS) {
    resources[resource] = Math.min(resources[resource], caps[resource]);
  }
  return { ...state, resources };
}

/**
 * The head start a perk gives: applied at the start of every run, and also right
 * away when it is bought (dormant seeds are earned at the Fire, so perks are usually
 * bought at the very start of the new forest).
 */
function applyHeadStart(state: GameState, id: PerkId): GameState {
  const resources = { ...state.resources } as Record<ResourceId, number>;
  switch (id) {
    case 'fertileSoil':
      resources.humus += FERTILE_SOIL_HUMUS;
      return withinCaps({
        ...state,
        resources,
        plants: { ...state.plants, lichen: state.plants.lichen + FERTILE_SOIL_LICHENS },
      });
    case 'lichenMemory': {
      const known = DISCOVERY_IDS.slice(0, LICHEN_MEMORY_DISCOVERIES).filter(
        (discovery) => !state.discoveries.includes(discovery),
      );
      for (const discovery of known) {
        for (const resource of RESOURCE_IDS) {
          resources[resource] += DISCOVERIES[discovery].grants[resource] ?? 0;
        }
      }
      return withinCaps({ ...state, resources, discoveries: [...state.discoveries, ...known] });
    }
    case 'earlySpirit':
      return afterProgress(state);
    default:
      return state;
  }
}

/**
 * A new run with the legacy's perks applied, plus what the previous forest leaves
 * behind (seeds kept in the soil, pines that come back from their cones).
 */
export function startRun(
  seed: number,
  legacy: Legacy,
  leftovers: { seeds: number; pines: number } = { seeds: 0, pines: 0 },
): GameState {
  const fresh = createInitialState(seed);
  const seedlings: Seedling[] = [];
  for (let i = 0; i < leftovers.pines; i++) {
    seedlings.push({ plant: 'pine', daysLeft: PLANTS.pine.growthDays });
  }
  let state: GameState = {
    ...fresh,
    resources: { ...fresh.resources, seeds: fresh.resources.seeds + leftovers.seeds },
    seedlings,
    legacy,
  };
  for (const id of PERK_IDS) {
    if (legacy.perks[id] > 0) {
      state = applyHeadStart(state, id);
    }
  }
  return withinCaps(state);
}

/** Trials open with controlled fires; each one is won once. */
export function canStartTrial(state: GameState, trial: TrialId): boolean {
  return (
    canBurn(state) && state.legacy.perks.controlledFires > 0 && !state.legacy.trials.includes(trial)
  );
}

/**
 * Lets the forest burn: keeps the legacy and starts again from bare ground,
 * under a trial's constraint when one is given.
 */
export function burn(state: GameState, trial: TrialId | null = null): GameState {
  if (!canBurn(state) || (trial !== null && !canStartTrial(state, trial))) {
    return state;
  }
  const gains = getFireGains(state);
  const legacy: Legacy = {
    ...state.legacy,
    ash: state.legacy.ash + gains.ash,
    dormantSeeds: state.legacy.dormantSeeds + gains.dormantSeeds,
    fires: state.legacy.fires + 1,
    notebook: [...new Set([...state.legacy.notebook, ...livingSpecies(state)])],
  };
  const perks = legacy.perks;
  // Under monoculture, pine seedlings would choose the single tree before the player does.
  const pinesReturn = perks.pyrophyticPines > 0 && (trial === null || !TRIALS[trial].singleTree);
  const leftovers = {
    seeds: perks.soilBank > 0 ? Math.floor(state.resources.seeds * SOIL_BANK_SHARE) : 0,
    pines: pinesReturn ? Math.floor(state.plants.pine * PYROPHYTIC_PINES_SHARE) : 0,
  };
  const [, seed] = nextRandom(state.rng);
  const next = startRun(seed, legacy, leftovers);
  return {
    ...next,
    trial,
    eventCount: state.eventCount + 1,
    events: [
      {
        id: state.eventCount + 1,
        day: 0,
        kind: 'fire',
        ash: gains.ash,
        dormantSeeds: gains.dormantSeeds,
      },
    ],
  };
}

export function perkCost(state: GameState, id: PerkId): number | null {
  const level = state.legacy.perks[id];
  return level >= PERKS[id].maxLevel ? null : PERKS[id].cost;
}

/** Buys one level of a seed bank advantage with dormant seeds. Head starts apply at once. */
export function buyPerk(state: GameState, id: PerkId): GameState {
  const cost = perkCost(state, id);
  if (cost === null || state.legacy.dormantSeeds < cost) {
    return state;
  }
  const legacy: Legacy = {
    ...state.legacy,
    dormantSeeds: state.legacy.dormantSeeds - cost,
    perks: { ...state.legacy.perks, [id]: state.legacy.perks[id] + 1 },
  };
  return applyHeadStart({ ...state, legacy }, id);
}

/**
 * Soil bank: the moment a discovery lets the soil bank's tree be planted, its seedlings
 * sprout from seeds kept in the soil. Not under a single-tree trial, where they would
 * choose the one tree for the player.
 */
export function sproutSoilBank(before: GameState, after: GameState): GameState {
  const singleTree = after.trial !== null && TRIALS[after.trial].singleTree;
  if (
    after.legacy.perks.soilBank === 0 ||
    singleTree ||
    isPlantUnlocked(before, SOIL_BANK_PLANT) ||
    !isPlantUnlocked(after, SOIL_BANK_PLANT)
  ) {
    return after;
  }
  const plant = SOIL_BANK_PLANT;
  const sprouts = Array.from({ length: SOIL_BANK_SEEDLINGS }, () => ({
    plant,
    daysLeft: PLANTS[plant].growthDays,
  }));
  const id = after.eventCount + 1;
  return {
    ...after,
    seedlings: [...after.seedlings, ...sprouts],
    eventCount: id,
    events: [
      ...after.events,
      { id, day: Math.floor(after.days), kind: 'soilBank', plant, count: SOIL_BANK_SEEDLINGS },
    ],
  };
}
