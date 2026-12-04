import { RESOURCE_IDS, type Amounts } from '../data/resources';
import { RITUALS, RITUAL_COST_GROWTH, RITUAL_IDS, type RitualId } from '../data/spirit';
import { getCalendar } from './calendar';
import { canAfford, pay } from './costs';
import { noRituals, type GameState, type Rituals } from './state';
import { hasDiscovery } from './unlocks';

/** The Spirit tab: rituals paid in Glow, with a temporary effect. */

export function isRitualUnlocked(state: GameState, id: RitualId): boolean {
  return RITUALS[id].requires.every((req) => hasDiscovery(state, req));
}

/** Times the ritual was cast this year: last year's count no longer weighs on the price. */
export function usesThisYear(state: GameState, id: RitualId): number {
  return state.rituals.year === getCalendar(state.days).year ? state.rituals.uses[id] : 0;
}

/** Cost of the next cast: base × growth^(casts this year). */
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

/** Casts a ritual: its effect starts at once, or lasts longer if it already runs. */
export function castRitual(state: GameState, id: RitualId): GameState {
  const cost = getRitualCost(state, id);
  if (!isRitualUnlocked(state, id) || !canAfford(state, cost)) {
    return state;
  }
  const paid = pay(state, cost);
  const def = RITUALS[id];
  const year = getCalendar(state.days).year;
  const rituals: Rituals = {
    year,
    uses: {
      ...(year === state.rituals.year ? state.rituals.uses : noRituals()),
      [id]: usesThisYear(state, id) + 1,
    },
    active: { ...state.rituals.active, [id]: state.rituals.active[id] + def.days },
  };
  const weather =
    def.weather === undefined
      ? paid.weather
      : {
          ...paid.weather,
          kind: def.weather,
          daysLeft: Math.max(
            rituals.active[id],
            paid.weather.kind === def.weather ? paid.weather.daysLeft : 0,
          ),
        };
  return { ...paid, rituals, weather };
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
