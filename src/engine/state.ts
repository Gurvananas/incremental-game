import type { AdaptationId } from '../data/adaptations';
import type { DiscoveryId } from '../data/discoveries';
import { PLANT_IDS, type PlantId } from '../data/plants';
import { PERK_IDS, type PerkId } from '../data/prestige';
import { RESOURCE_IDS, RESOURCES, type ResourceId } from '../data/resources';
import { NEIGHBOR_IDS, TRUST_START, type NeighborId } from '../data/exchanges';
import { RITUAL_IDS, type RitualId } from '../data/spirit';
import type { BiomeId } from '../data/territory';
import type { TrialId } from '../data/trials';
import { SPECIES_IDS, type SpeciesId } from '../data/species';
import type { WeatherKind } from '../data/weather';
import type { WindfallKind } from '../data/windfalls';

export type Resources = Readonly<Record<ResourceId, number>>;
export type PlantCounts = Readonly<Record<PlantId, number>>;
export type SpeciesCounts = Readonly<Record<SpeciesId, number>>;

export interface Seedling {
  readonly plant: PlantId;
  /** Game days left before adulthood. */
  readonly daysLeft: number;
}

/** An adult tree on its way to old age. */
export interface AgeingTree {
  readonly plant: PlantId;
  /** Game days before it grows old. */
  readonly daysLeft: number;
}

export interface Weather {
  readonly kind: WeatherKind;
  /** Game days left, the current one included. */
  readonly daysLeft: number;
  /** Already drawn, so it can be announced the day before. */
  readonly next: WeatherKind;
  readonly nextDays: number;
}

/** A rare event waiting in the journal for a click. */
export interface Windfall {
  /** Counts them through the run, so the journal tells one from the next. */
  readonly id: number;
  readonly kind: WindfallKind;
  /** The game day it is gone (GameState.days). */
  readonly until: number;
}

/** Something the engine did on its own, for the journal to tell. */
export type GameEvent = { readonly id: number; readonly day: number } & (
  | { readonly kind: 'forecast'; readonly weather: WeatherKind }
  | { readonly kind: 'mast'; readonly year: number }
  | {
      readonly kind: 'fell';
      readonly plant: PlantId;
      readonly count: number;
      readonly cause: 'age' | 'storm' | 'beetles';
    }
  | { readonly kind: 'lightning'; readonly plant: PlantId; readonly count: number }
  | { readonly kind: 'beetles'; readonly phase: 'risk' | 'start' | 'end' }
  | { readonly kind: 'seedlingsLost'; readonly count: number }
  | { readonly kind: 'fire'; readonly ash: number; readonly dormantSeeds: number }
  | { readonly kind: 'migrants'; readonly phase: 'arrive' | 'leave' }
  | { readonly kind: 'trialWon'; readonly trial: TrialId }
  | { readonly kind: 'villageCut'; readonly plant: PlantId; readonly count: number }
  | { readonly kind: 'soilBank'; readonly plant: PlantId; readonly count: number }
  | {
      readonly kind: 'planted';
      readonly species: SpeciesId;
      readonly plant: PlantId;
      readonly count: number;
    }
);

/** The Spirit's rituals in this run. */
export interface Rituals {
  /** The year `uses` counts for: prices go back to their base each new year. */
  readonly year: number;
  /** Times each ritual was cast that year. */
  readonly uses: Readonly<Record<RitualId, number>>;
  /** Game days left of each ritual's effect (0: not active). */
  readonly active: Readonly<Record<RitualId, number>>;
  /** Days the next summer will last longer (Long summer). */
  readonly pendingSummer: number;
}

export function noRituals(): Record<RitualId, number> {
  const counts = {} as Record<RitualId, number>;
  for (const id of RITUAL_IDS) {
    counts[id] = 0;
  }
  return counts;
}

export const NO_RITUALS: Rituals = {
  year: 1,
  uses: noRituals(),
  active: noRituals(),
  pendingSummer: 0,
};

/** Exchanges with the neighbours in this run. */
export interface Exchanges {
  readonly trust: Readonly<Record<NeighborId, number>>;
  readonly corridors: readonly NeighborId[];
  /** Measures of marsh silt (fractional with the trust bonus). */
  readonly silt: number;
  /** Village nest boxes (whole ones are cavities). */
  readonly nestBoxes: number;
}

export function startingTrust(): Record<NeighborId, number> {
  const trust = {} as Record<NeighborId, number>;
  for (const id of NEIGHBOR_IDS) {
    trust[id] = TRUST_START;
  }
  return trust;
}

export const NO_EXCHANGES: Exchanges = {
  trust: startingTrust(),
  corridors: [],
  silt: 0,
  nestBoxes: 0,
};

/** What survives the Fire, from one run to the next. */
export interface Legacy {
  /** Each point: +1% to all production. */
  readonly ash: number;
  /** Unspent dormant seeds, for the seed bank. */
  readonly dormantSeeds: number;
  /** Level of each seed bank advantage. */
  readonly perks: Readonly<Record<PerkId, number>>;
  readonly fires: number;
  /** Every plant and species ever seen, across runs (the naturalist's notebook). */
  readonly notebook: readonly string[];
  /** Trials won, for their permanent rewards. */
  readonly trials: readonly TrialId[];
}

export function noPerks(): Record<PerkId, number> {
  const perks = {} as Record<PerkId, number>;
  for (const id of PERK_IDS) {
    perks[id] = 0;
  }
  return perks;
}

export const NO_LEGACY: Legacy = {
  ash: 0,
  dormantSeeds: 0,
  perks: noPerks(),
  fires: 0,
  notebook: [],
  trials: [],
};

/**
 * The whole game state. It must stay a plain, JSON-serialisable object:
 * no classes, no functions, no Maps. Engine functions never mutate it;
 * they return a new state.
 */
export interface GameState {
  /** Game days elapsed since the start of the run (fractional). */
  readonly days: number;
  /** Days the calendar runs behind `days` (whole days added to summers by Long summer). */
  readonly calendarShift: number;
  readonly resources: Resources;
  /** Adult plantations, old ones included. */
  readonly plants: PlantCounts;
  /** How many of the adults are old (trees only). */
  readonly old: PlantCounts;
  /** One entry per adult tree that is not old yet: how long it has left. */
  readonly ageing: readonly AgeingTree[];
  /** Plantations still growing. */
  readonly seedlings: readonly Seedling[];
  /** In the order they were made. */
  readonly discoveries: readonly DiscoveryId[];
  readonly adaptations: readonly AdaptationId[];
  /** Population of each species (fractional: individuals come and go gradually). */
  readonly animals: SpeciesCounts;
  /** Niches the player gave to each species (whole numbers). */
  readonly assignments: SpeciesCounts;
  readonly weather: Weather;
  /** Open ground left by fallen trees (fractional: they close slowly). */
  readonly clearings: number;
  /** The year of the current or next mast (seeds ×3 all that year). */
  readonly mastYear: number;
  /** Days in a row with bark beetle conditions (negative: calm days in a row). */
  readonly beetleRiskDays: number;
  readonly outbreak: boolean;
  readonly rituals: Rituals;
  readonly exchanges: Exchanges;
  /** Neighbouring lands colonised, in order. */
  readonly biomes: readonly BiomeId[];
  /** The trial this forest grows under, if any. */
  readonly trial: TrialId | null;
  /** Recent events, oldest first, for the journal. */
  readonly events: readonly GameEvent[];
  /** Id of the last event ever logged. */
  readonly eventCount: number;
  /** Kept through the Fire. */
  readonly legacy: Legacy;
  /** The rare event waiting for a click, if any. */
  readonly windfall: Windfall | null;
  /** The weather event waiting for a click, if any (a fertile storm), in its own place. */
  readonly weatherWindfall: Windfall | null;
  /** Rare events so far in this run. */
  readonly windfallCount: number;
  /** Internal state of the seeded RNG (see engine/rng.ts). */
  readonly rng: number;
  /** A second stream for rare events, so catching one changes nothing else (engine/windfalls.ts). */
  readonly windfallRng: number;
}

export function initialResources(): Record<ResourceId, number> {
  const resources = {} as Record<ResourceId, number>;
  for (const id of RESOURCE_IDS) {
    resources[id] = RESOURCES[id].initial;
  }
  return resources;
}

export function noPlants(): Record<PlantId, number> {
  const plants = {} as Record<PlantId, number>;
  for (const id of PLANT_IDS) {
    plants[id] = 0;
  }
  return plants;
}

export function noAnimals(): Record<SpeciesId, number> {
  const animals = {} as Record<SpeciesId, number>;
  for (const id of SPECIES_IDS) {
    animals[id] = 0;
  }
  return animals;
}

export const INITIAL_WEATHER: Weather = {
  kind: 'clear',
  daysLeft: 5,
  next: 'rain',
  nextDays: 3,
};

/** Starts the rare events' random stream away from the main one (engine/windfalls.ts). */
export const WINDFALL_SEED_MASK = 0x9e3779b9;

/** The first mast comes in year 3. */
export const FIRST_MAST_YEAR = 3;

export function createInitialState(seed: number): GameState {
  return {
    days: 0,
    calendarShift: 0,
    resources: initialResources(),
    plants: noPlants(),
    old: noPlants(),
    ageing: [],
    seedlings: [],
    discoveries: [],
    adaptations: [],
    animals: noAnimals(),
    assignments: noAnimals(),
    weather: INITIAL_WEATHER,
    clearings: 0,
    mastYear: FIRST_MAST_YEAR,
    beetleRiskDays: 0,
    outbreak: false,
    rituals: NO_RITUALS,
    exchanges: NO_EXCHANGES,
    biomes: [],
    trial: null,
    events: [],
    eventCount: 0,
    legacy: NO_LEGACY,
    windfall: null,
    weatherWindfall: null,
    windfallCount: 0,
    rng: seed >>> 0,
    windfallRng: (seed ^ WINDFALL_SEED_MASK) >>> 0,
  };
}
