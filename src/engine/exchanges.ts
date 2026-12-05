import {
  CORRIDOR_COST,
  EXCHANGES_REQUIRE,
  MIGRATION_DAYS,
  MIGRATION_SEASONS,
  NEIGHBORS,
  NEST_BOXES_MAX,
  NITROGEN_GROWTH,
  SILT_MAX,
  SILT_STORAGE,
  TRUST_BONUS,
  TRUST_BONUS_FROM,
  TRUST_MAX,
  TRUST_PER_EXCHANGE,
  type NeighborId,
} from '../data/exchanges';
import { DAYS_PER_SEASON, SEASONS } from '../data/time';
import { getDate } from './calendar';
import { canAfford, pay } from './costs';
import type { CalendarDate } from './calendar';
import type { Exchanges, GameState } from './state';
import { hasDiscovery } from './unlocks';

/** Neighbours met through migrants: exchanges, trust and corridors. */

export function areExchangesUnlocked(state: GameState): boolean {
  return hasDiscovery(state, EXCHANGES_REQUIRE);
}

/** Migrants pass during the first days of spring and autumn. */
export function isMigrationDate(date: CalendarDate): boolean {
  return MIGRATION_SEASONS.includes(date.season) && date.dayOfSeason <= MIGRATION_DAYS;
}

export function isMigrationOpen(state: GameState): boolean {
  return isMigrationDate(getDate(state));
}

/** A neighbour can be reached when the migrants pass, or all year through a corridor. */
export function canReach(state: GameState, id: NeighborId): boolean {
  return (
    areExchangesUnlocked(state) &&
    (isMigrationOpen(state) || state.exchanges.corridors.includes(id))
  );
}

/** What one exchange gives now: more once the neighbour trusts the forest. */
export function giftAmount(state: GameState, id: NeighborId): number {
  const bonus = state.exchanges.trust[id] >= TRUST_BONUS_FROM ? 1 + TRUST_BONUS : 1;
  return NEIGHBORS[id].amount * bonus;
}

export function exchange(state: GameState, id: NeighborId): GameState {
  const def = NEIGHBORS[id];
  if (!canReach(state, id) || !canAfford(state, def.wants)) {
    return state;
  }
  const paid = pay(state, def.wants);
  const amount = giftAmount(state, id);
  const before = paid.exchanges;
  const exchanges: Exchanges = {
    ...before,
    trust: { ...before.trust, [id]: Math.min(TRUST_MAX, before.trust[id] + TRUST_PER_EXCHANGE) },
    nitrogenDays: before.nitrogenDays + (def.gives === 'nitrogen' ? amount : 0),
    silt: before.silt + (def.gives === 'silt' ? amount : 0),
    nestBoxes: before.nestBoxes + (def.gives === 'nestBoxes' ? amount : 0),
  };
  const resources =
    def.gives === 'minerals'
      ? { ...paid.resources, minerals: paid.resources.minerals + amount }
      : paid.resources;
  return { ...paid, resources, exchanges };
}

/** An ecological corridor: the neighbour stays open all year. */
export function buildCorridor(state: GameState, id: NeighborId): GameState {
  if (
    !areExchangesUnlocked(state) ||
    state.exchanges.corridors.includes(id) ||
    !canAfford(state, CORRIDOR_COST)
  ) {
    return state;
  }
  const paid = pay(state, CORRIDOR_COST);
  return {
    ...paid,
    exchanges: { ...paid.exchanges, corridors: [...paid.exchanges.corridors, id] },
  };
}

/** Tree seedlings grow faster while the river's nitrogen lasts. */
export function nitrogenGrowth(state: GameState): number {
  return state.exchanges.nitrogenDays > 0 ? NITROGEN_GROWTH : 1;
}

/** Marsh silt: a multiplier on the Water and Humus storage. */
export function siltStorage(state: GameState): number {
  return 1 + SILT_STORAGE * Math.min(SILT_MAX, state.exchanges.silt);
}

/** Cavities from the village's nest boxes. */
export function nestBoxCavities(state: GameState): number {
  return Math.min(NEST_BOXES_MAX, Math.floor(state.exchanges.nestBoxes));
}

/** Game days before the migrants come back (0 while they are here). */
export function daysUntilMigration(state: GameState): number {
  const date = getDate(state);
  if (isMigrationDate(date)) {
    return 0;
  }
  const order = SEASONS.indexOf(date.season);
  for (let ahead = 1; ahead <= SEASONS.length; ahead++) {
    const season = SEASONS[(order + ahead) % SEASONS.length];
    if (season !== undefined && MIGRATION_SEASONS.includes(season)) {
      return (ahead - 1) * DAYS_PER_SEASON + (DAYS_PER_SEASON - date.dayOfSeason + 1);
    }
  }
  return 0;
}

/** Game days the migrants still stay (0 when they are away). */
export function migrationDaysLeft(state: GameState): number {
  const date = getDate(state);
  return isMigrationDate(date) ? MIGRATION_DAYS - date.dayOfSeason + 1 : 0;
}
