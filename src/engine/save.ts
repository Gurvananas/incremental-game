import { ADAPTATION_IDS, type AdaptationId } from '../data/adaptations';
import { DISCOVERY_IDS, type DiscoveryId } from '../data/discoveries';
import { LIFESPAN_SPREAD } from '../data/forest';
import { PLANTS, PLANT_IDS, type PlantId } from '../data/plants';
import { RESOURCE_IDS } from '../data/resources';
import { SPECIES_IDS, type SpeciesId } from '../data/species';
import { WEATHER_KINDS, type WeatherKind } from '../data/weather';
import { PERK_IDS, PERKS } from '../data/prestige';
import { RITUAL_IDS } from '../data/spirit';
import { NEIGHBOR_IDS, TRUST_MAX, type NeighborId } from '../data/exchanges';
import { BIOME_IDS, type BiomeId } from '../data/territory';
import { TRIAL_IDS, type TrialId } from '../data/trials';
import { WINDFALLS, WINDFALL_DAYS, WINDFALL_KINDS, type WindfallKind } from '../data/windfalls';
import {
  FIRST_MAST_YEAR,
  INITIAL_WEATHER,
  WINDFALL_SEED_MASK,
  NO_LEGACY,
  NO_RITUALS,
  noPerks,
  startingTrust,
  type Exchanges,
  noRituals,
  type Legacy,
  type Rituals,
  initialResources,
  noAnimals,
  noPlants,
  type GameState,
  type AgeingTree,
  type Seedling,
  type Weather,
  type Windfall,
} from './state';

/**
 * Save format version. Bump it, and add a migration below, whenever the
 * shape of GameState changes in a way hydrate() cannot absorb on its own
 * (a renamed or removed field, a field whose meaning changes).
 * Adding a new resource, plant or discovery, or a new field with a safe
 * default, does NOT need a migration: hydrate() fills the gaps.
 */
export const SAVE_VERSION = 2;

export interface SaveFile {
  readonly version: number;
  /** Real time of the save, in ms since the epoch. Used for offline progress. */
  readonly savedAt: number;
  readonly state: GameState;
}

export type SaveErrorReason = 'corrupt' | 'too-new';

export class SaveError extends Error {
  readonly reason: SaveErrorReason;

  constructor(reason: SaveErrorReason, message: string) {
    super(message);
    this.name = 'SaveError';
    this.reason = reason;
  }
}

type RawSave = Record<string, unknown>;

/** Upgrades a raw save object from version n to version n + 1. */
export type Migration = (save: RawSave) => RawSave;

/**
 * Version 1 gave river nitrogen as days of faster tree growth: one trade gave
 * 30 days. Version 2 gives it as the Nitrogen resource: one trade gives 100.
 * The days left are turned into Nitrogen at that rate.
 */
const V1_NITROGEN_PER_DAY = 100 / 30;

function v1NitrogenToResource(save: RawSave): RawSave {
  const state = save.state;
  if (!isRecord(state) || !isRecord(state.exchanges)) {
    return save;
  }
  const { nitrogenDays, ...exchanges } = state.exchanges;
  const days = isNonNegativeNumber(nitrogenDays) ? nitrogenDays : 0;
  const resources = isRecord(state.resources) ? state.resources : {};
  const nitrogen = isNonNegativeNumber(resources.nitrogen) ? resources.nitrogen : 0;
  return {
    ...save,
    state: {
      ...state,
      exchanges,
      resources: { ...resources, nitrogen: nitrogen + days * V1_NITROGEN_PER_DAY },
    },
  };
}

/** MIGRATIONS[n] upgrades a save from version n to version n + 1. Each one needs a test. */
export const MIGRATIONS: Readonly<Record<number, Migration>> = {
  1: v1NitrogenToResource,
};

function isRecord(value: unknown): value is RawSave {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isPlantId(value: unknown): value is PlantId {
  return (PLANT_IDS as readonly unknown[]).includes(value);
}

function isDiscoveryId(value: unknown): value is DiscoveryId {
  return (DISCOVERY_IDS as readonly unknown[]).includes(value);
}

function hydratePlants(raw: unknown): Record<PlantId, number> {
  const plants = noPlants();
  if (isRecord(raw)) {
    for (const id of PLANT_IDS) {
      const count = raw[id];
      if (isNonNegativeNumber(count) && Number.isInteger(count)) {
        plants[id] = count;
      }
    }
  }
  return plants;
}

function hydrateSpecies(raw: unknown, wholeNumbers: boolean): Record<SpeciesId, number> {
  const counts = noAnimals();
  if (isRecord(raw)) {
    for (const id of SPECIES_IDS) {
      const count = raw[id];
      if (isNonNegativeNumber(count) && (!wholeNumbers || Number.isInteger(count))) {
        counts[id] = count;
      }
    }
  }
  return counts;
}

/**
 * Trees on their way to old age. A save from before v0.5 has none: its young
 * trees get times spread over a whole lifespan, as trees of unknown age.
 */
function hydrateAgeing(
  raw: unknown,
  plants: Record<PlantId, number>,
  old: Record<PlantId, number>,
): AgeingTree[] {
  if (Array.isArray(raw)) {
    return raw.flatMap((item: unknown) =>
      isRecord(item) && isPlantId(item.plant) && isNonNegativeNumber(item.daysLeft)
        ? [{ plant: item.plant, daysLeft: item.daysLeft }]
        : [],
    );
  }
  const ageing: AgeingTree[] = [];
  for (const plant of PLANT_IDS) {
    const young = plants[plant] - old[plant];
    const longest = PLANTS[plant].lifespanDays * (1 + LIFESPAN_SPREAD);
    for (let i = 0; i < young && longest > 0; i++) {
      ageing.push({ plant, daysLeft: (longest * (i + 0.5)) / young });
    }
  }
  return ageing;
}

function hydrateSeedlings(raw: unknown): Seedling[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.flatMap((item: unknown) =>
    isRecord(item) && isPlantId(item.plant) && isNonNegativeNumber(item.daysLeft)
      ? [{ plant: item.plant, daysLeft: item.daysLeft }]
      : [],
  );
}

function hydrateDiscoveries(raw: unknown): DiscoveryId[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return [...new Set(raw.filter(isDiscoveryId))];
}

function isAdaptationId(value: unknown): value is AdaptationId {
  return (ADAPTATION_IDS as readonly unknown[]).includes(value);
}

function isWeatherKind(value: unknown): value is WeatherKind {
  return (WEATHER_KINDS as readonly unknown[]).includes(value);
}

function isTrialId(value: unknown): value is TrialId {
  return (TRIAL_IDS as readonly unknown[]).includes(value);
}

function hydrateLegacy(raw: unknown): Legacy {
  if (!isRecord(raw)) {
    return NO_LEGACY;
  }
  const perks = noPerks();
  if (isRecord(raw.perks)) {
    for (const id of PERK_IDS) {
      const level = raw.perks[id];
      if (isNonNegativeNumber(level) && Number.isInteger(level)) {
        perks[id] = Math.min(level, PERKS[id].maxLevel);
      }
    }
  }
  const whole = (value: unknown): number => (isNonNegativeNumber(value) ? Math.floor(value) : 0);
  return {
    ash: whole(raw.ash),
    dormantSeeds: whole(raw.dormantSeeds),
    perks,
    fires: whole(raw.fires),
    notebook: Array.isArray(raw.notebook)
      ? [...new Set(raw.notebook.filter((id): id is string => typeof id === 'string'))]
      : [],
    trials: Array.isArray(raw.trials) ? [...new Set(raw.trials.filter(isTrialId))] : [],
  };
}

function hydrateRituals(raw: unknown): Rituals {
  if (!isRecord(raw) || !isNonNegativeNumber(raw.year) || !Number.isInteger(raw.year)) {
    return NO_RITUALS;
  }
  const counts = (
    value: unknown,
    wholeNumbers: boolean,
  ): Record<(typeof RITUAL_IDS)[number], number> => {
    const result = noRituals();
    if (isRecord(value)) {
      for (const id of RITUAL_IDS) {
        const count = value[id];
        if (isNonNegativeNumber(count) && (!wholeNumbers || Number.isInteger(count))) {
          result[id] = count;
        }
      }
    }
    return result;
  };
  return {
    year: raw.year,
    uses: counts(raw.uses, true),
    active: counts(raw.active, false),
    pendingSummer:
      isNonNegativeNumber(raw.pendingSummer) && Number.isInteger(raw.pendingSummer)
        ? raw.pendingSummer
        : 0,
  };
}

function hydrateExchanges(raw: unknown): Exchanges {
  const trust = startingTrust();
  if (!isRecord(raw)) {
    return { trust, corridors: [], silt: 0, nestBoxes: 0 };
  }
  if (isRecord(raw.trust)) {
    for (const id of NEIGHBOR_IDS) {
      const value = raw.trust[id];
      if (isNonNegativeNumber(value)) {
        trust[id] = Math.min(TRUST_MAX, value);
      }
    }
  }
  const isNeighbor = (value: unknown): value is NeighborId =>
    (NEIGHBOR_IDS as readonly unknown[]).includes(value);
  const amount = (value: unknown): number => (isNonNegativeNumber(value) ? value : 0);
  return {
    trust,
    corridors: Array.isArray(raw.corridors) ? [...new Set(raw.corridors.filter(isNeighbor))] : [],
    silt: amount(raw.silt),
    nestBoxes: amount(raw.nestBoxes),
  };
}

function hydrateWeather(raw: unknown): Weather {
  if (
    isRecord(raw) &&
    isWeatherKind(raw.kind) &&
    isWeatherKind(raw.next) &&
    isNonNegativeNumber(raw.daysLeft) &&
    isNonNegativeNumber(raw.nextDays)
  ) {
    return { kind: raw.kind, next: raw.next, daysLeft: raw.daysLeft, nextDays: raw.nextDays };
  }
  return INITIAL_WEATHER;
}

/** The rare event waiting when the game was saved: it keeps the time it had left. */
/** A waiting rare event; `weather` tells which place it is read from (engine/windfalls.ts). */
function hydrateWindfall(
  raw: unknown,
  days: number,
  count: number,
  weather: boolean,
): Windfall | null {
  if (
    isRecord(raw) &&
    (WINDFALL_KINDS as readonly unknown[]).includes(raw.kind) &&
    (WINDFALLS[raw.kind as WindfallKind].weather !== undefined) === weather &&
    typeof raw.id === 'number' &&
    Number.isInteger(raw.id) &&
    raw.id >= 1 &&
    raw.id <= count &&
    isNonNegativeNumber(raw.until) &&
    raw.until > days &&
    raw.until <= days + WINDFALL_DAYS
  ) {
    return { id: raw.id, kind: raw.kind as WindfallKind, until: raw.until };
  }
  return null;
}

export function serialize(state: GameState, savedAt: number): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt, state };
  return JSON.stringify(file);
}

/** Runs the migrations needed to bring a raw save up to `target`. */
export function migrate(
  save: RawSave,
  migrations: Readonly<Record<number, Migration>> = MIGRATIONS,
  target: number = SAVE_VERSION,
): RawSave {
  let version = save.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 0) {
    throw new SaveError('corrupt', 'The save has no valid version number.');
  }
  if (version > target) {
    throw new SaveError('too-new', `The save comes from a newer version (${version}).`);
  }
  let current = save;
  while (version < target) {
    const migration = migrations[version];
    if (migration === undefined) {
      throw new SaveError('corrupt', `No migration from save version ${version}.`);
    }
    version += 1;
    current = { ...migration(current), version };
  }
  return current;
}

/** Builds a valid GameState from untrusted data. Missing parts get their starting value. */
function hydrate(raw: unknown): GameState {
  if (!isRecord(raw)) {
    throw new SaveError('corrupt', 'The save has no game state.');
  }
  if (!isNonNegativeNumber(raw.days)) {
    throw new SaveError('corrupt', 'The save has an invalid day count.');
  }
  if (typeof raw.rng !== 'number' || !Number.isInteger(raw.rng)) {
    throw new SaveError('corrupt', 'The save has an invalid RNG state.');
  }
  const resources = initialResources();
  if (isRecord(raw.resources)) {
    for (const id of RESOURCE_IDS) {
      const amount = raw.resources[id];
      if (isNonNegativeNumber(amount)) {
        resources[id] = amount;
      }
    }
  }
  const plants = hydratePlants(raw.plants);
  // Old trees are a subset of the adults.
  const old = hydratePlants(raw.old);
  for (const id of PLANT_IDS) {
    old[id] = Math.min(old[id], plants[id]);
  }
  const windfallCount =
    isNonNegativeNumber(raw.windfallCount) && Number.isInteger(raw.windfallCount)
      ? raw.windfallCount
      : 0;
  return {
    days: raw.days,
    calendarShift:
      isNonNegativeNumber(raw.calendarShift) && Number.isInteger(raw.calendarShift)
        ? Math.min(raw.calendarShift, Math.floor(raw.days))
        : 0,
    resources,
    plants,
    old,
    ageing: hydrateAgeing(raw.ageing, plants, old),
    seedlings: hydrateSeedlings(raw.seedlings),
    discoveries: hydrateDiscoveries(raw.discoveries),
    adaptations: Array.isArray(raw.adaptations)
      ? [...new Set(raw.adaptations.filter(isAdaptationId))]
      : [],
    animals: hydrateSpecies(raw.animals, false),
    assignments: hydrateSpecies(raw.assignments, true),
    weather: hydrateWeather(raw.weather),
    clearings: isNonNegativeNumber(raw.clearings) ? raw.clearings : 0,
    mastYear:
      isNonNegativeNumber(raw.mastYear) && Number.isInteger(raw.mastYear)
        ? raw.mastYear
        : FIRST_MAST_YEAR,
    beetleRiskDays:
      typeof raw.beetleRiskDays === 'number' && Number.isInteger(raw.beetleRiskDays)
        ? raw.beetleRiskDays
        : 0,
    outbreak: raw.outbreak === true,
    rituals: hydrateRituals(raw.rituals),
    exchanges: hydrateExchanges(raw.exchanges),
    trial: isTrialId(raw.trial) ? raw.trial : null,
    biomes: Array.isArray(raw.biomes)
      ? [
          ...new Set(
            raw.biomes.filter((id): id is BiomeId =>
              (BIOME_IDS as readonly unknown[]).includes(id),
            ),
          ),
        ]
      : [],
    // Past events were already told; the journal starts afresh after a load.
    events: [],
    eventCount: isNonNegativeNumber(raw.eventCount) ? Math.floor(raw.eventCount) : 0,
    legacy: hydrateLegacy(raw.legacy),
    windfall: hydrateWindfall(raw.windfall, raw.days, windfallCount, false),
    weatherWindfall: hydrateWindfall(raw.weatherWindfall, raw.days, windfallCount, true),
    windfallCount,
    rng: raw.rng >>> 0,
    // Saves from before rare events start their stream from the main one.
    windfallRng:
      typeof raw.windfallRng === 'number' && Number.isInteger(raw.windfallRng)
        ? raw.windfallRng >>> 0
        : (raw.rng ^ WINDFALL_SEED_MASK) >>> 0,
  };
}

export function deserialize(
  text: string,
  migrations: Readonly<Record<number, Migration>> = MIGRATIONS,
): SaveFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new SaveError('corrupt', 'The save is not valid JSON.');
  }
  if (!isRecord(parsed)) {
    throw new SaveError('corrupt', 'The save is not an object.');
  }
  const upgraded = migrate(parsed, migrations);
  if (!isNonNegativeNumber(upgraded.savedAt)) {
    throw new SaveError('corrupt', 'The save has no valid date.');
  }
  return { version: SAVE_VERSION, savedAt: upgraded.savedAt, state: hydrate(upgraded.state) };
}

/** Turns a serialised save into a text code the player can copy and back up. */
export function encodeSave(json: string): string {
  let binary = '';
  for (const byte of new TextEncoder().encode(json)) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export function decodeSave(code: string): string {
  try {
    const bytes = Uint8Array.from(atob(code.trim()), (char) => char.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new SaveError('corrupt', 'The save code is invalid.');
  }
}
