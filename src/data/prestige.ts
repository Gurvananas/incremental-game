import type { DiscoveryId } from './discoveries';
import type { Era } from './eras';
import type { PlantId } from './plants';

/** The Fire, the prestige (docs/design.md, "Prestige : l'Incendie"). */

/** A Fire is possible from this era on (it only pays off later). */
export const FIRE_MIN_ERA = 4;

/** Ash = floor((biomass − threshold) / per point). */
export const ASH_BIOMASS_THRESHOLD = 1000;
export const ASH_BIOMASS_PER_POINT = 100;

/** Each point of Ash adds this much to all production, for good. */
export const ASH_PRODUCTION_BONUS = 0.01;

/** Ash feeds the soil: each point makes these trees grow old this much faster. */
export const ASH_AGEING_PER_POINT = 0.002;
export const ASH_AGEING_PLANTS: readonly PlantId[] = ['oak'];
/** During a trial, Ash works at this share (production and ageing): a trial is a real detour. */
export const TRIAL_ASH_SHARE = 0.5;

/** Dormant seeds = living species at the Fire minus this. */
export const DORMANT_SPECIES_THRESHOLD = 10;
/** Each dormant seed kept unspent adds this much to all production (spent ones no longer do). */
export const DORMANT_SEED_BONUS = 0.0025;

export const PERK_IDS = [
  'fertileSoil',
  'deepRoots',
  'wingedSeeds',
  'soilBank',
  'lichenMemory',
  'pyrophyticPines',
  'ancestralSong',
  'earlySpirit',
  'controlledFires',
] as const;
export type PerkId = (typeof PERK_IDS)[number];

export interface PerkDef {
  /** Dormant seeds for each level. */
  readonly cost: number;
  /** How many times it can be bought. */
  readonly maxLevel: number;
}

/** The seed bank: permanent advantages bought with dormant seeds. */
export const PERKS: Readonly<Record<PerkId, PerkDef>> = {
  fertileSoil: { cost: 3, maxLevel: 1 },
  deepRoots: { cost: 3, maxLevel: 5 },
  wingedSeeds: { cost: 3, maxLevel: 1 },
  soilBank: { cost: 3, maxLevel: 1 },
  lichenMemory: { cost: 5, maxLevel: 1 },
  pyrophyticPines: { cost: 5, maxLevel: 1 },
  ancestralSong: { cost: 5, maxLevel: 1 },
  earlySpirit: { cost: 10, maxLevel: 1 },
  controlledFires: { cost: 10, maxLevel: 1 },
};

/** Fertile soil: the next runs start with this. */
export const FERTILE_SOIL_HUMUS = 50;
export const FERTILE_SOIL_LICHENS = 5;
/**
 * Fertile soil also ages oaks (the trees Ash ages) at least as fast as this much Ash
 * would: it helps the first runs, then fades once Ash goes beyond it.
 */
export const FERTILE_SOIL_AGEING_ASH = 250;
/** Deep roots: +10% to all storage caps per level. */
export const DEEP_ROOTS_STORAGE = 0.1;
/** Winged seeds: birches grow this many times faster. */
export const WINGED_SEEDS_GROWTH = 2;
/** Soil bank: share of the Seeds that survive the Fire (within the starting storage). */
export const SOIL_BANK_SHARE = 0.1;
/**
 * Soil bank: as soon as this tree can be planted, this many of its seedlings sprout
 * from seeds kept in the soil (not under a single-tree trial: they would choose the tree).
 */
export const SOIL_BANK_PLANT: PlantId = 'oak';
export const SOIL_BANK_SEEDLINGS = 5;
/** Lichen memory: the first discoveries are known from the start. */
export const LICHEN_MEMORY_DISCOVERIES = 3;
/** Pyrophytic pines: share of the pines that come back as seedlings after the Fire. */
export const PYROPHYTIC_PINES_SHARE = 0.2;
/** Ancestral song: more Songs. */
export const ANCESTRAL_SONG_BONUS = 0.25;
/** Early spirit: this discovery (fireflies, the Spirit tab) comes free on reaching this era. */
export const EARLY_SPIRIT_DISCOVERY: DiscoveryId = 'bioluminescence';
export const EARLY_SPIRIT_ERA: Era = 3;
