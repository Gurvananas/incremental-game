import type { DiscoveryId } from './discoveries';
import type { Amounts } from './resources';
import type { Season } from './time';

/** Neighbours and exchanges (docs/design.md, "Voisins et échanges", "Règles précisées en v0.5"). */

export const NEIGHBOR_IDS = ['river', 'marsh', 'mountain', 'village'] as const;
export type NeighborId = (typeof NEIGHBOR_IDS)[number];

/** What a neighbour gives for one exchange. */
export type Gift = 'nitrogen' | 'silt' | 'minerals' | 'nestBoxes';

export interface NeighborDef {
  /** Paid for one exchange. */
  readonly wants: Amounts;
  readonly gives: Gift;
  /** Days of nitrogen, measures of silt, Minerals or nest boxes per exchange. */
  readonly amount: number;
}

export const NEIGHBORS: Readonly<Record<NeighborId, NeighborDef>> = {
  river: { wants: { deadwood: 50 }, gives: 'nitrogen', amount: 30 },
  marsh: { wants: { insects: 100 }, gives: 'silt', amount: 1 },
  mountain: { wants: { seeds: 500 }, gives: 'minerals', amount: 50 },
  village: { wants: { berries: 100 }, gives: 'nestBoxes', amount: 1 },
};

/** The exchanges tab opens with this discovery. */
export const EXCHANGES_REQUIRE: DiscoveryId = 'migration';

/** Migrants pass in these seasons, for the first days of each. */
export const MIGRATION_SEASONS: readonly Season[] = ['spring', 'autumn'];
export const MIGRATION_DAYS = 10;

/** Trust of each neighbour, from 0 to TRUST_MAX. */
export const TRUST_START = 30;
export const TRUST_MAX = 100;
export const TRUST_PER_EXCHANGE = 5;
/** From this much trust on, a neighbour gives this much more. */
export const TRUST_BONUS_FROM = 50;
export const TRUST_BONUS = 0.25;

/** An ecological corridor keeps a neighbour open all year. */
export const CORRIDOR_COST: Amounts = { seeds: 2000, humus: 500 };

/** Nitrogen from the river: tree seedlings grow this much faster while it lasts. */
export const NITROGEN_GROWTH = 1.25;
/** Village nest boxes: at most this many become cavities. */
export const NEST_BOXES_MAX = 10;
/** Silt from the marsh: each measure adds this share to the Water and Humus storage... */
export const SILT_STORAGE = 0.1;
/** ...up to this many measures. */
export const SILT_MAX = 5;

/** The village forgets: its trust falls this much each year... */
export const VILLAGE_TRUST_LOSS_PER_YEAR = 5;
/** ...and below this, it cuts adult trees at the edge of the forest, this many a season. */
export const VILLAGE_CUTS_BELOW = 20;
export const VILLAGE_CUTS_PER_SEASON = 1;
