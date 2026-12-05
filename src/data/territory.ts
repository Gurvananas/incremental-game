import type { DiscoveryId } from './discoveries';
import type { NicheAmounts } from './niches';
import type { Amounts } from './resources';

/** Neighbouring lands the forest can colonise (docs/design.md, "Territoire", "Règles précisées en v0.5"). */

export const BIOME_IDS = ['river', 'marsh', 'mountain'] as const;
export type BiomeId = (typeof BIOME_IDS)[number];

export interface BiomeDef {
  /** Land added to the forest's surface (crowns are measured against it). */
  readonly surface: number;
  /** Niches for the biome's own species. */
  readonly niches: NicheAmounts;
}

export const BIOMES: Readonly<Record<BiomeId, BiomeDef>> = {
  river: { surface: 25, niches: { riverbank: 3 } },
  marsh: { surface: 25, niches: { reedbed: 3 } },
  mountain: { surface: 25, niches: { scree: 3 } },
};

/** The Territory tab opens with this discovery. */
export const TERRITORY_REQUIRES: DiscoveryId = 'swarming';

/** Price of the first biome; each one colonised makes the next cost this much more. */
export const BIOME_COST: Amounts = { minerals: 500, seeds: 10000 };
export const BIOME_COST_GROWTH = 1.25;
