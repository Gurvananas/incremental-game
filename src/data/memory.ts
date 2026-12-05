import type { DiscoveryId } from './discoveries';

/** The Memory of rings (docs/design.md, "Règles précisées en v0.5"). */

/** Share of the stored Resin that turns into Amber each game day. */
export const AMBER_MATURING_PER_DAY = 0.005;

/** Resin only matures into Amber once the forest remembers. */
export const AMBER_REQUIRES: DiscoveryId = 'memory';
