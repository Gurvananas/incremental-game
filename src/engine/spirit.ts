import type { PlantId } from '../data/plants';
import { RESOURCE_IDS, type Amounts } from '../data/resources';
import { RITUALS, RITUAL_COST_GROWTH, RITUAL_IDS, type RitualId } from '../data/spirit';
import { getDate } from './calendar';
import type { GameState, Rituals } from './state';
import { hasDiscovery } from './unlocks';

/**
 * Rituals of the Spirit (paid in Glow) and of the Memory (paid in Rings): who may
 * cast them, what they cost, and what running ones do. Casting is in rituals.ts.
 */

export function isRitualUnlocked(state: GameState, id: RitualId): boolean {
  const def = RITUALS[id];
  return (
    def.requires.every((req) => hasDiscovery(state, req)) &&
    (def.requiresPlant === null || state.plants[def.requiresPlant] >= 1)
  );
}

/** Casts that weigh on the price: this year's for the Spirit, all of them for the Memory. */
export function usesThisYear(state: GameState, id: RitualId): number {
  return !RITUALS[id].resetsYearly || state.rituals.year === getDate(state).year
    ? state.rituals.uses[id]
    : 0;
}

/** Cost of the next cast: base × growth^(casts that count). */
export function getRitualCost(state: GameState, id: RitualId): Amounts {
  const factor = RITUAL_COST_GROWTH ** usesThisYear(state, id);
  const cost: Amounts = {};
  for (const resource of RESOURCE_IDS) {
    const base = RITUALS[id].cost[resource];
    if (base !== undefined) {
      cost[resource] = base * factor;
    }
  }
  return cost;
}

/** The ritual counts as cast once more; yearly prices start again in a new year. */
export function countCast(state: GameState, id: RitualId): Rituals {
  const year = getDate(state).year;
  const uses = { ...state.rituals.uses };
  if (year !== state.rituals.year) {
    for (const other of RITUAL_IDS) {
      if (RITUALS[other].resetsYearly) {
        uses[other] = 0;
      }
    }
  }
  uses[id] += 1;
  return { ...state.rituals, year, uses };
}

/** One day of every running ritual goes by. */
export function passRitualDay(rituals: Rituals): Rituals {
  if (RITUAL_IDS.every((id) => rituals.active[id] === 0)) {
    return rituals;
  }
  const active = { ...rituals.active };
  for (const id of RITUAL_IDS) {
    active[id] = Math.max(0, active[id] - 1);
  }
  return { ...rituals, active };
}

/** How much faster seedlings grow because of running rituals. */
export function ritualGrowth(state: GameState): number {
  return RITUAL_IDS.reduce(
    (product, id) => (state.rituals.active[id] > 0 ? product * RITUALS[id].growth : product),
    1,
  );
}

/** How much faster adults of this plant grow old because of running rituals. */
export function ritualAgeing(state: GameState, plant: PlantId): number {
  return RITUAL_IDS.reduce(
    (product, id) =>
      state.rituals.active[id] > 0 ? product * (RITUALS[id].ageing[plant] ?? 1) : product,
    1,
  );
}
