import type { ResourceId } from './resources';
import { SECONDS_PER_DAY } from './time';

/**
 * Rare events to click (docs/design.md, "Événements à cliquer"): they wait in the journal
 * for a short while and reward the attentive player, without costing the idle one anything.
 */

export const WINDFALL_KINDS = ['windSeed', 'rareMushroom', 'whiteStag'] as const;
export type WindfallKind = (typeof WINDFALL_KINDS)[number];

export interface WindfallDef {
  /**
   * The resource it gives. It only comes once this resource has appeared, and while its
   * storage has room: one that would give nothing does not come.
   */
  readonly resource: ResourceId;
  /** Share of that resource's storage it gives, within the storage. */
  readonly storageShare: number;
}

export const WINDFALLS: Readonly<Record<WindfallKind, WindfallDef>> = {
  // A seed carried by the wind: Seeds storage holds a quarter of an hour of production or so.
  windSeed: { resource: 'seeds', storageShare: 0.5 },
  // A rare mushroom: Spores storage holds hours of production, so a smaller share.
  rareMushroom: { resource: 'spores', storageShare: 0.1 },
  // A white stag passing: Glow is scarce outside summer.
  whiteStag: { resource: 'glow', storageShare: 0.2 },
};

/** Chance each game day that one appears, when none is waiting: one every 10 minutes on average. */
export const WINDFALL_CHANCE_PER_DAY = 1 / 300;

/** Game days one waits for a click before it is gone (30 seconds). */
export const WINDFALL_DAYS = 30 / SECONDS_PER_DAY;
