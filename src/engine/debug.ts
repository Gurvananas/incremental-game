import { RESOURCE_IDS, type ResourceId } from '../data/resources';
import { WINDFALL_DAYS, WINDFALL_KINDS } from '../data/windfalls';
import { getCaps } from './production';
import type { GameState } from './state';

/** Debug helper: fills every resource up to its cap. */
export function fillResources(state: GameState): GameState {
  const caps = getCaps(state);
  const resources = {} as Record<ResourceId, number>;
  for (const id of RESOURCE_IDS) {
    resources[id] = caps[id];
  }
  return { ...state, resources };
}

/** Debug helper: a rare event now, each kind in turn, even before its resource appeared. */
export function summonWindfall(state: GameState): GameState {
  const kind = WINDFALL_KINDS[state.windfallCount % WINDFALL_KINDS.length] ?? 'windSeed';
  const id = state.windfallCount + 1;
  return {
    ...state,
    windfall: { id, kind, until: state.days + WINDFALL_DAYS },
    windfallCount: id,
  };
}
