/** Canopy and growth stages (docs/design.md, "Stades de croissance" and "Canopée"). */

/** The land's surface: crowns are measured against it. Territory will extend it. */
export const LAND_SURFACE = 100;

/**
 * Each tree grows old after its kind's lifespan, give or take this share, drawn
 * once when it becomes adult: an oak of 50 years grows old between 40 and 60.
 */
export const LIFESPAN_SPREAD = 0.2;

/** The canopy never closes completely. */
export const MAX_CANOPY = 0.95;

/** Shade plants produce (SHADE_BASE + canopy): a little even in full sun. */
export const SHADE_BASE = 0.3;

/** Acid litter (pines) never takes more than this share of the Humus production. */
export const MAX_HUMUS_PENALTY = 0.5;

/** A seedling past half its growth time is young and produces this share. */
export const YOUNG_PRODUCTION = 0.5;

/** The engine keeps this many recent events for the journal. */
export const EVENT_LOG_SIZE = 30;

/** A fallen tree leaves a clearing; clearings close up by this share each day. */
export const CLEARING_CLOSING_PER_DAY = 0.01;

/** Roe deer browsing slows that closing, down to this share at most. */
export const CLEARING_MIN_CLOSING = 0.1;

/** One wolf territory for this many adult trees. */
export const TREES_PER_TERRITORY = 20;
