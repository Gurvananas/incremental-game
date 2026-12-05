import { RITUALS, type RitualId } from '../data/spirit';
import { SECONDS_PER_DAY } from '../data/time';
import { canAfford, pay } from './costs';
import { simulateOffline } from './offline';
import { countCast, getRitualCost, isRitualUnlocked } from './spirit';
import type { GameState, Rituals } from './state';

/**
 * Casts a ritual. Its effect starts at once, or lasts longer if it already runs;
 * a dreamed season goes by at once; a long summer waits for the next autumn.
 */
export function castRitual(state: GameState, id: RitualId): GameState {
  const cost = getRitualCost(state, id);
  if (!isRitualUnlocked(state, id) || !canAfford(state, cost)) {
    return state;
  }
  const def = RITUALS[id];
  const paid = pay(state, cost);
  const counted = countCast(paid, id);
  const rituals: Rituals = {
    ...counted,
    active: { ...counted.active, [id]: counted.active[id] + def.days },
    pendingSummer: counted.pendingSummer + def.longerSummer,
  };
  let next: GameState = { ...paid, rituals };
  if (def.weather !== null) {
    const kept = next.weather.kind === def.weather ? next.weather.daysLeft : 0;
    next = {
      ...next,
      weather: { ...next.weather, kind: def.weather, daysLeft: Math.max(rituals.active[id], kept) },
    };
  }
  if (def.skipDays > 0) {
    next = simulateOffline(next, def.skipDays * SECONDS_PER_DAY).state;
  }
  return next;
}
