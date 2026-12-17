import type { Era } from './eras';
import type { Amounts } from './resources';

/** Discoveries of the mycelial network. Values from docs/design.md, "Découvertes". */

export const DISCOVERY_IDS = [
  'symbiosis',
  'rooting',
  'flowering',
  'pollination',
  'dispersal',
  'fruiting',
  'foodChain',
  'predation',
  'lignification',
  'decomposition',
  'mycorrhizae',
  'migration',
  'canopy',
  'motherTrees',
  'trophicCascade',
  'bioluminescence',
  'memory',
  'swarming',
  'pyrophytia',
] as const;
export type DiscoveryId = (typeof DISCOVERY_IDS)[number];

export interface DiscoveryDef {
  readonly cost: Amounts;
  readonly requires: readonly DiscoveryId[];
  /** Multiplies storage caps. */
  readonly storageMultiplier: Amounts;
  /** Multiplies everything produced of these resources. */
  readonly productionMultiplier: Amounts;
  /** Given once, when the discovery is made. */
  readonly grants: Amounts;
  /** Era opened by this discovery. */
  readonly era?: Era;
  /** Turns on the Balance index (biodiversity multiplier). */
  readonly revealsBalance?: boolean;
  /** Multiplies the Ash a Fire gives. */
  readonly ashMultiplier?: number;
  /** Multiplies the Nitrogen tree seedlings need to grow. */
  readonly treeSeedlingNitrogen?: number;
}

const BASE = { requires: [], storageMultiplier: {}, productionMultiplier: {}, grants: {} } as const;

export const DISCOVERIES: Readonly<Record<DiscoveryId, DiscoveryDef>> = {
  symbiosis: { ...BASE, cost: { spores: 10 } },
  rooting: {
    ...BASE,
    cost: { spores: 25 },
    requires: ['symbiosis'],
    storageMultiplier: { sap: 2 },
  },
  flowering: {
    ...BASE,
    cost: { spores: 60 },
    requires: ['rooting'],
    grants: { seeds: 25 },
    era: 2,
  },
  pollination: { ...BASE, cost: { spores: 150 }, requires: ['flowering'] },
  dispersal: {
    ...BASE,
    cost: { spores: 250 },
    requires: ['pollination'],
    storageMultiplier: { seeds: 2, spores: 2 },
  },
  fruiting: { ...BASE, cost: { spores: 400 }, requires: ['dispersal'], era: 3 },
  foodChain: { ...BASE, cost: { spores: 700 }, requires: ['fruiting'], revealsBalance: true },
  predation: { ...BASE, cost: { spores: 1200 }, requires: ['foodChain'] },
  lignification: { ...BASE, cost: { spores: 2000 }, requires: ['fruiting'], era: 4 },
  decomposition: { ...BASE, cost: { spores: 3500 }, requires: ['lignification'] },
  mycorrhizae: {
    ...BASE,
    cost: { spores: 6000 },
    requires: ['decomposition'],
    productionMultiplier: { spores: 2 },
    storageMultiplier: { spores: 2 },
    // The fungi bring nitrogen to the young trees they link.
    treeSeedlingNitrogen: 0.75,
  },
  migration: { ...BASE, cost: { spores: 5000 }, requires: ['lignification'] },
  canopy: { ...BASE, cost: { spores: 9000 }, requires: ['lignification'], era: 5 },
  motherTrees: {
    ...BASE,
    cost: { spores: 15000 },
    requires: ['mycorrhizae', 'canopy'],
    storageMultiplier: { spores: 2 },
  },
  trophicCascade: { ...BASE, cost: { spores: 25000 }, requires: ['predation', 'canopy'] },
  bioluminescence: { ...BASE, cost: { spores: 30000 }, requires: ['mycorrhizae', 'canopy'] },
  memory: {
    ...BASE,
    cost: { spores: 125000 },
    requires: ['motherTrees'],
    storageMultiplier: { spores: 2 },
    era: 6,
  },
  // Young colonies leave the forest for the neighbouring lands.
  swarming: { ...BASE, cost: { spores: 80000 }, requires: ['migration', 'memory'] },
  // Pine cones that only open in a fire: the forest is ready to burn and come back.
  pyrophytia: {
    ...BASE,
    cost: { spores: 150000, rings: 1000 },
    requires: ['memory'],
    ashMultiplier: 2,
  },
};
