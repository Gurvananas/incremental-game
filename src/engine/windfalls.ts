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

/**
 * Kinds that can come now: those whose resource has appeared and whose storage has room.
 * One that would give nothing does not come at all.
 */
export function availableWindfalls(state: GameState): WindfallKind[] {
  return WINDFALL_KINDS.filter(
    (kind) => isResourceVisible(state, WINDFALLS[kind].resource) && windfallReward(state, kind) > 0,
  );
}

/**
 * Once a day: the waiting one leaves when its time is up; otherwise one may appear.
 * `day` is the whole day that just began.
 */
export function passWindfallDay(state: GameState, day: number): GameState {
  if (state.windfall !== null) {
    return day >= state.windfall.until ? { ...state, windfall: null } : state;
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

/** What catching it gives now: a share of the storage, within what is left of it. */
export function windfallReward(state: GameState, kind: WindfallKind): number {
  const { resource, storageShare } = WINDFALLS[kind];
  const cap = getCaps(state)[resource];
  return Math.max(0, Math.min(cap * storageShare, cap - state.resources[resource]));
}

/** The player catches the waiting one. Same state back if it is gone (or another one). */
export function catchWindfall(state: GameState, id: number): GameState {
  const windfall = state.windfall;
  if (windfall === null || windfall.id !== id) {
    return state;
  }
  const resource = WINDFALLS[windfall.kind].resource;
  return {
    ...state,
    windfall: null,
    resources: {
      ...state.resources,
      [resource]: state.resources[resource] + windfallReward(state, windfall.kind),
    },
  };
}
