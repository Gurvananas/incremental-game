import {
  WINDFALLS,
  WINDFALL_CHANCE_PER_DAY,
  WINDFALL_DAYS,
  WINDFALL_KINDS,
  type WindfallKind,
} from '../data/windfalls';
import { getCaps } from './production';
import { nextRandom } from './rng';
import type { GameState, Windfall } from './state';
import { isResourceVisible } from './unlocks';

/**
 * Rare events to click. They are drawn on a random stream of their own (`windfallRng`):
 * catching one or not, the weather, the threats and the rest of the forest stay the same.
 */

/** Kinds drawn at random on any day; weather ones come only with their weather. */
const RANDOM_KINDS = WINDFALL_KINDS.filter((kind) => WINDFALLS[kind].weather === undefined);
const WEATHER_KINDS = WINDFALL_KINDS.filter((kind) => WINDFALLS[kind].weather !== undefined);

/** One can come only once its resource has appeared, and while its storage has room. */
function canCome(state: GameState, kind: WindfallKind): boolean {
  return isResourceVisible(state, WINDFALLS[kind].resource) && windfallReward(state, kind) > 0;
}

/**
 * Kinds that can come now at random: those whose resource has appeared and whose storage
 * has room. One that would give nothing does not come at all.
 */
export function availableWindfalls(state: GameState): WindfallKind[] {
  return RANDOM_KINDS.filter((kind) => canCome(state, kind));
}

/** It leaves unclicked: what arrives anyway, if anything, reaches the stock. */
function leave(state: GameState, windfall: Windfall): GameState {
  const { resource, missedShare } = WINDFALLS[windfall.kind];
  const gift = missedShare * windfallReward(state, windfall.kind);
  return gift > 0
    ? { ...state, resources: { ...state.resources, [resource]: state.resources[resource] + gift } }
    : state;
}

/** The random ones: the waiting one leaves when its time is up; otherwise one may appear. */
function passRandomDay(state: GameState, day: number): GameState {
  if (state.windfall !== null) {
    return day >= state.windfall.until
      ? { ...leave(state, state.windfall), windfall: null }
      : state;
  }
  const kinds = availableWindfalls(state);
  if (kinds.length === 0) {
    return state;
  }
  const [roll, afterRoll] = nextRandom(state.windfallRng);
  if (roll >= WINDFALL_CHANCE_PER_DAY) {
    return { ...state, windfallRng: afterRoll };
  }
  const [pick, afterPick] = nextRandom(afterRoll);
  const kind = kinds[Math.floor(pick * kinds.length)] ?? kinds[0];
  if (kind === undefined) {
    return state;
  }
  const windfall: Windfall = { id: state.windfallCount + 1, kind, until: day + WINDFALL_DAYS };
  return { ...state, windfall, windfallCount: windfall.id, windfallRng: afterPick };
}

/** The weather ones, in their own place: one may come on a day of its weather. */
function passWeatherDay(state: GameState, day: number): GameState {
  const waiting = state.weatherWindfall;
  if (waiting !== null) {
    return day >= waiting.until ? { ...leave(state, waiting), weatherWindfall: null } : state;
  }
  const kind = WEATHER_KINDS.find(
    (id) => WINDFALLS[id].weather?.kind === state.weather.kind && canCome(state, id),
  );
  const chance = kind === undefined ? 0 : (WINDFALLS[kind].weather?.chancePerDay ?? 0);
  if (kind === undefined || chance <= 0) {
    return state;
  }
  const [roll, afterRoll] = nextRandom(state.windfallRng);
  if (roll >= chance) {
    return { ...state, windfallRng: afterRoll };
  }
  const windfall: Windfall = { id: state.windfallCount + 1, kind, until: day + WINDFALL_DAYS };
  return {
    ...state,
    weatherWindfall: windfall,
    windfallCount: windfall.id,
    windfallRng: afterRoll,
  };
}

/**
 * Once a day, after the weather of the day is known. `day` is the whole day that just began.
 */
export function passWindfallDay(state: GameState, day: number): GameState {
  return passWeatherDay(passRandomDay(state, day), day);
}

/** What catching it gives now: a share of the storage, within what is left of it. */
export function windfallReward(state: GameState, kind: WindfallKind): number {
  const { resource, storageShare } = WINDFALLS[kind];
  const cap = getCaps(state)[resource];
  return Math.max(0, Math.min(cap * storageShare, cap - state.resources[resource]));
}

/** The player catches a waiting one. Same state back if it is gone (or another one). */
export function catchWindfall(state: GameState, id: number): GameState {
  const slot =
    state.windfall?.id === id
      ? 'windfall'
      : state.weatherWindfall?.id === id
        ? 'weatherWindfall'
        : null;
  const windfall = slot === null ? null : state[slot];
  if (slot === null || windfall === null) {
    return state;
  }
  const resource = WINDFALLS[windfall.kind].resource;
  return {
    ...state,
    [slot]: null,
    resources: {
      ...state.resources,
      [resource]: state.resources[resource] + windfallReward(state, windfall.kind),
    },
  };
}

/** The rare events waiting now, random one first. */
export function waitingWindfalls(state: GameState): Windfall[] {
  return [state.windfall, state.weatherWindfall].filter((w): w is Windfall => w !== null);
}
