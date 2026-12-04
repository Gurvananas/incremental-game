import type { DiscoveryId } from './discoveries';
import type { Amounts } from './resources';
import { DAYS_PER_SEASON } from './time';
import type { WeatherKind } from './weather';

/** Rituals of the Spirit, paid in Glow (docs/design.md, "Esprit"). */

export const RITUAL_IDS = ['rainCall', 'seedBlessing'] as const;
export type RitualId = (typeof RITUAL_IDS)[number];

export interface RitualDef {
  readonly cost: Amounts;
  readonly requires: readonly DiscoveryId[];
  /** How long the effect lasts, in game days. Casting again while it lasts adds this much. */
  readonly days: number;
  /** The weather turns to this for the whole effect. */
  readonly weather?: WeatherKind;
  /** Seedlings grow this much faster while it lasts. */
  readonly growth: number;
}

/** Each ritual costs this much more every time it is cast in the same year. */
export const RITUAL_COST_GROWTH = 1.25;

export const RITUALS: Readonly<Record<RitualId, RitualDef>> = {
  // Ten days of rain, called on a dry summer.
  rainCall: {
    cost: { glow: 100 },
    requires: ['bioluminescence'],
    days: 10,
    weather: 'rain',
    growth: 1,
  },
  // A season of fast growth for every seedling.
  seedBlessing: {
    cost: { glow: 150 },
    requires: ['bioluminescence'],
    days: DAYS_PER_SEASON,
    growth: 2,
  },
};
