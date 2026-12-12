import type { DiscoveryId } from './discoveries';
import type { NicheAmounts, NicheId } from './niches';
import type { PlantId } from './plants';
import type { Amounts, ResourceId } from './resources';
import type { Season } from './time';

/**
 * Animals (the "kittens"). Each one lives in a niche the player assigns to it,
 * eats something, and gives something back. docs/design.md, "Population".
 */

export const SPECIES_IDS = [
  'earthworm',
  'ant',
  'bee',
  'butterfly',
  'tit',
  'hedgehog',
  'rabbit',
  'fox',
  'woodpecker',
  'squirrel',
  'jay',
  'roeDeer',
  'tawnyOwl',
  'wolf',
  'firefly',
  'beaver',
  'heron',
  'chamois',
] as const;
export type SpeciesId = (typeof SPECIES_IDS)[number];

/** What an individual eats per game day: a resource, or individuals of a prey species. */
export type Food =
  | { readonly resource: ResourceId; readonly perDay: number }
  | { readonly prey: SpeciesId; readonly perDay: number };

export interface SpeciesDef {
  readonly niche: NicheId;
  /** Eaten in this order: the second food only covers what the first one could not. */
  readonly diet: readonly Food[];
  /** Births per individual per game day when fed, slowed as the niches fill up (logistic). */
  readonly birthsPerDay: number;
  /** Share of the free assigned niches filled by newcomers per game day. */
  readonly arrivalsPerDay: number;
  /** Per fed individual, per real second. */
  readonly produces: Amounts;
  /** Storage added per individual. */
  readonly storage: Amounts;
  /** Added to the Seeds multiplier per fed individual (pollination, dispersal). */
  readonly seedBonus: number;
  /** Weight of each individual in the animal half of the Balance index. */
  readonly balanceWeight: number;
  /** Asleep in winter: eats nothing, gives nothing, does not breed. */
  readonly hibernates: boolean;
  /** Counts toward overgrazing. */
  readonly grazer: boolean;
  /** Niches each individual makes for others (a woodpecker carves cavities). */
  readonly makesNiches: NicheAmounts;
  /** Share of bark beetle damage each fed individual prevents. */
  readonly beetleShield: number;
  /** Free seedlings each individual plants per game day (forgotten caches). */
  readonly plantsPerDay: Readonly<Partial<Record<PlantId, number>>>;
  /** Share of overgrazing each individual prevents (wolves keep grazers moving). */
  readonly grazingShield: number;
  /** Keeps clearings open by browsing the young shoots (roe deer). */
  readonly keepsClearings: boolean;
  /** Only produces in this season (fireflies glow in summer). */
  readonly activeSeason: Season | null;
  readonly requires: readonly DiscoveryId[];
}

const BASE = {
  diet: [],
  birthsPerDay: 0.05,
  arrivalsPerDay: 0.02,
  produces: {},
  storage: {},
  seedBonus: 0,
  balanceWeight: 1,
  hibernates: false,
  grazer: false,
  makesNiches: {},
  beetleShield: 0,
  plantsPerDay: {},
  grazingShield: 0,
  keepsClearings: false,
  activeSeason: null,
} as const satisfies Omit<SpeciesDef, 'niche' | 'requires'>;

export const SPECIES: Readonly<Record<SpeciesId, SpeciesDef>> = {
  earthworm: {
    ...BASE,
    niche: 'soil',
    diet: [{ resource: 'litter', perDay: 0.06 }],
    // Turning litter into soil releases its nitrogen.
    produces: { humus: 0.03, nitrogen: 0.001 },
    storage: { humus: 5 },
    requires: ['symbiosis'],
  },
  ant: {
    ...BASE,
    niche: 'soil',
    diet: [{ resource: 'nectar', perDay: 0.02 }],
    storage: { water: 10 },
    seedBonus: 0.02,
    requires: ['flowering'],
  },
  bee: {
    ...BASE,
    niche: 'flower',
    diet: [{ resource: 'nectar', perDay: 0.04 }],
    seedBonus: 0.05,
    hibernates: true,
    requires: ['pollination'],
  },
  butterfly: {
    ...BASE,
    niche: 'flower',
    diet: [{ resource: 'nectar', perDay: 0.03 }],
    seedBonus: 0.02,
    balanceWeight: 2,
    hibernates: true,
    requires: ['pollination'],
  },
  tit: {
    ...BASE,
    niche: 'thicket',
    diet: [
      { resource: 'insects', perDay: 0.06 },
      { resource: 'berries', perDay: 0.04 },
    ],
    produces: { songs: 0.02 },
    requires: ['foodChain'],
  },
  hedgehog: {
    ...BASE,
    niche: 'groundShelter',
    diet: [{ resource: 'insects', perDay: 0.08 }],
    produces: { humus: 0.005 },
    hibernates: true,
    requires: ['foodChain'],
  },
  rabbit: {
    ...BASE,
    niche: 'grassland',
    diet: [{ resource: 'sap', perDay: 0.2 }],
    birthsPerDay: 0.08,
    arrivalsPerDay: 0.03,
    produces: { humus: 0.005 },
    grazer: true,
    requires: ['foodChain'],
  },
  fox: {
    ...BASE,
    niche: 'burrow',
    diet: [
      { prey: 'rabbit', perDay: 0.05 },
      { resource: 'berries', perDay: 0.1 },
    ],
    birthsPerDay: 0.02,
    arrivalsPerDay: 0.01,
    requires: ['predation'],
  },
  woodpecker: {
    ...BASE,
    niche: 'deadwood',
    diet: [{ resource: 'insects', perDay: 0.08 }],
    makesNiches: { cavity: 0.5 },
    beetleShield: 0.05,
    requires: ['decomposition'],
  },
  squirrel: {
    ...BASE,
    niche: 'cavity',
    diet: [
      { resource: 'seeds', perDay: 0.1 },
      { resource: 'berries', perDay: 0.1 },
    ],
    storage: { seeds: 20 },
    plantsPerDay: { hazel: 0.0005 },
    requires: ['migration'],
  },
  jay: {
    ...BASE,
    niche: 'branch',
    diet: [
      { resource: 'seeds', perDay: 0.05 },
      { resource: 'berries', perDay: 0.05 },
    ],
    seedBonus: 0.02,
    // Jays bury acorns too: free oaks once oaks can grow here.
    plantsPerDay: { hazel: 0.0005, oak: 0.0002 },
    requires: ['migration'],
  },
  roeDeer: {
    ...BASE,
    niche: 'clearing',
    diet: [
      { resource: 'sap', perDay: 0.3 },
      { resource: 'seeds', perDay: 0.2 },
    ],
    birthsPerDay: 0.04,
    produces: { humus: 0.005 },
    grazer: true,
    keepsClearings: true,
    requires: ['canopy'],
  },
  tawnyOwl: {
    ...BASE,
    niche: 'cavity',
    diet: [
      { prey: 'rabbit', perDay: 0.02 },
      { resource: 'insects', perDay: 0.05 },
    ],
    birthsPerDay: 0.02,
    arrivalsPerDay: 0.01,
    produces: { songs: 0.01, glow: 0.003 },
    requires: ['trophicCascade'],
  },
  wolf: {
    ...BASE,
    niche: 'territory',
    diet: [
      { prey: 'roeDeer', perDay: 0.05 },
      { prey: 'rabbit', perDay: 0.05 },
    ],
    birthsPerDay: 0.02,
    arrivalsPerDay: 0.01,
    // A trophic cascade: wolves weigh heavily in the Balance.
    balanceWeight: 4,
    grazingShield: 0.05,
    requires: ['trophicCascade'],
  },
  firefly: {
    ...BASE,
    niche: 'wetLitter',
    produces: { glow: 0.02 },
    activeSeason: 'summer',
    requires: ['bioluminescence'],
  },
  // The colonised lands (Territory): one species each, housed by its biome.
  beaver: {
    ...BASE,
    niche: 'riverbank',
    diet: [{ resource: 'deadwood', perDay: 0.5 }],
    birthsPerDay: 0.03,
    // Dams hold water back.
    produces: { water: 0.05 },
    storage: { water: 50 },
    requires: ['swarming'],
  },
  heron: {
    ...BASE,
    niche: 'reedbed',
    diet: [{ resource: 'insects', perDay: 0.5 }],
    birthsPerDay: 0.03,
    produces: { songs: 0.005 },
    requires: ['swarming'],
  },
  chamois: {
    ...BASE,
    niche: 'scree',
    diet: [{ resource: 'sap', perDay: 0.3 }],
    birthsPerDay: 0.03,
    produces: { humus: 0.005 },
    requires: ['swarming'],
  },
};
