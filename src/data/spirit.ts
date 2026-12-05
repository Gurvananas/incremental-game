import type { DiscoveryId } from './discoveries';
import type { PlantId } from './plants';
import type { Amounts } from './resources';
import { DAYS_PER_SEASON, DAYS_PER_YEAR } from './time';
import type { WeatherKind } from './weather';

/**
 * Rituals: the Spirit's, paid in Glow, and the Memory's, paid in Rings
 * (docs/design.md, "Règles précisées en v0.5").
 */

export const RITUAL_IDS = [
  'rainCall',
  'seedBlessing',
  'eldersVigil',
  'dreamedSeason',
  'longSummer',
] as const;
export type RitualId = (typeof RITUAL_IDS)[number];

export interface RitualDef {
  /** The tab it is cast from. */
  readonly tab: 'spirit' | 'memory';
  readonly cost: Amounts;
  readonly requires: readonly DiscoveryId[];
  /** A plantation that must be standing (the sacred grove). */
  readonly requiresPlant: PlantId | null;
  /** Prices go back to their base each new year (Spirit) or keep growing (Memory). */
  readonly resetsYearly: boolean;
  /** How long the effect lasts, in game days. Casting again while it lasts adds this much. */
  readonly days: number;
  /** The weather turns to this for the whole effect. */
  readonly weather: WeatherKind | null;
  /** Seedlings grow this much faster while it lasts. */
  readonly growth: number;
  /** These adults grow old this much faster while it lasts. */
  readonly ageing: Readonly<Partial<Record<PlantId, number>>>;
  /** Game days that go by at once, as if the player had been away. */
  readonly skipDays: number;
  /** Days added to the next summer. */
  readonly longerSummer: number;
}

/** Each ritual costs this much more every time it is cast (in the same year, for the Spirit). */
export const RITUAL_COST_GROWTH = 1.25;

const BASE = {
  requiresPlant: null,
  resetsYearly: true,
  days: 0,
  weather: null,
  growth: 1,
  ageing: {},
  skipDays: 0,
  longerSummer: 0,
} as const;

export const RITUALS: Readonly<Record<RitualId, RitualDef>> = {
  // Ten days of rain, called on a dry summer.
  rainCall: {
    ...BASE,
    tab: 'spirit',
    cost: { glow: 100 },
    requires: ['bioluminescence'],
    days: 10,
    weather: 'rain',
  },
  // A season of fast growth for every seedling.
  seedBlessing: {
    ...BASE,
    tab: 'spirit',
    cost: { glow: 150 },
    requires: ['bioluminescence'],
    days: DAYS_PER_SEASON,
    growth: 2,
  },
  // A year of watching over the old oaks: more of them become mother trees and venerables.
  eldersVigil: {
    ...BASE,
    tab: 'spirit',
    cost: { glow: 400 },
    requires: ['memory'],
    requiresPlant: 'sacredGrove',
    days: DAYS_PER_YEAR,
    ageing: { oak: 2 },
  },
  // The forest dreams a season ahead.
  dreamedSeason: {
    ...BASE,
    tab: 'memory',
    cost: { rings: 25 },
    requires: ['memory'],
    resetsYearly: false,
    skipDays: DAYS_PER_SEASON,
  },
  // The next summer lasts longer.
  longSummer: {
    ...BASE,
    tab: 'memory',
    cost: { rings: 15 },
    requires: ['memory'],
    resetsYearly: false,
    longerSummer: 20,
  },
};
