import type { ResourceId } from './resources';
import { SECONDS_PER_DAY } from './time';
import type { WeatherKind } from './weather';

/**
 * Rare events to click (docs/design.md, "Événements à cliquer"): they wait in the journal
 * for a short while and reward the attentive player, without costing the idle one anything.
 */

export const WINDFALL_KINDS = ['windSeed', 'rareMushroom', 'whiteStag', 'fertileStorm'] as const;
export type WindfallKind = (typeof WINDFALL_KINDS)[number];

export interface WindfallDef {
  /**
   * The resource it gives. It only comes once this resource has appeared, and while its
   * storage has room: one that would give nothing does not come.
   */
  readonly resource: ResourceId;
  /** Share of that resource's storage it gives, within the storage. */
  readonly storageShare: number;
  /** Share of that gift that arrives anyway when nobody catches it. */
  readonly missedShare: number;
  /**
   * A weather event: it comes only on days of this weather, with this chance each day,
   * in a place of its own in the journal (it neither waits for the others nor blocks them).
   */
  readonly weather?: { readonly kind: WeatherKind; readonly chancePerDay: number };
}

export const WINDFALLS: Readonly<Record<WindfallKind, WindfallDef>> = {
  // A seed carried by the wind: Seeds storage holds a quarter of an hour of production or so.
  windSeed: { resource: 'seeds', storageShare: 0.5, missedShare: 0 },
  // A rare mushroom: Spores storage holds hours of production, so a smaller share.
  rareMushroom: { resource: 'spores', storageShare: 0.1, missedShare: 0 },
  // A white stag passing: Glow is scarce outside summer.
  whiteStag: { resource: 'glow', storageShare: 0.2, missedShare: 0 },
  // A fertile storm: lightning fixes nitrogen from the air. Missed, the rain washes three
  // quarters of it away and the last quarter reaches the soil on its own.
  fertileStorm: {
    resource: 'nitrogen',
    storageShare: 0.3,
    missedShare: 0.25,
    weather: { kind: 'thunderstorm', chancePerDay: 1 / 3 },
  },
};

/**
 * Chance each game day that one of the others appears, when none is waiting: one every
 * 10 minutes on average.
 */
export const WINDFALL_CHANCE_PER_DAY = 1 / 300;

/** Game days one waits for a click before it is gone (30 seconds). */
export const WINDFALL_DAYS = 30 / SECONDS_PER_DAY;
