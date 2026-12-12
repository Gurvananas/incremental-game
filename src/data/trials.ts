import type { Era } from './eras';
import type { PlantId } from './plants';
import type { ResourceId } from './resources';
import type { SpeciesId } from './species';

/** Trials: runs under a constraint (docs/design.md, "Épreuves"). */

export const TRIAL_IDS = [
  'eternalDrought',
  'silentSpring',
  'poorSoil',
  'monoculture',
  'noPredators',
] as const;
export type TrialId = (typeof TRIAL_IDS)[number];

/** A permanent reward, kept through every Fire. */
export type TrialReward =
  | {
      readonly kind: 'plant';
      readonly plant: PlantId;
      readonly resource: ResourceId;
      readonly factor: number;
    }
  | { readonly kind: 'species'; readonly species: SpeciesId; readonly factor: number }
  | { readonly kind: 'beetles'; readonly factor: number }
  | { readonly kind: 'overgrazing'; readonly factor: number };

export interface TrialDef {
  /** Multiplier on all Water gained during the trial (rain, moss, ponds...). */
  readonly water: number;
  /** Multiplier on all Humus produced during the trial. */
  readonly humus: number;
  /** Multiplier on all Nitrogen gained during the trial. */
  readonly nitrogen: number;
  /** Species that never come during the trial. */
  readonly banned: readonly SpeciesId[];
  /** Only one kind of tree may be planted during the trial. */
  readonly singleTree: boolean;
  /** With no predators to keep them in check, grazers take every free grassland niche. */
  readonly wildGrazers: boolean;
  readonly reward: TrialReward;
}

const FREE = {
  water: 1,
  humus: 1,
  nitrogen: 1,
  banned: [],
  singleTree: false,
  wildGrazers: false,
} as const;

export const TRIALS: Readonly<Record<TrialId, TrialDef>> = {
  eternalDrought: {
    ...FREE,
    water: 0.5,
    reward: { kind: 'plant', plant: 'moss', resource: 'water', factor: 1.5 },
  },
  silentSpring: {
    ...FREE,
    banned: ['bee', 'butterfly'],
    reward: { kind: 'plant', plant: 'flowers', resource: 'seeds', factor: 1.1 },
  },
  poorSoil: {
    ...FREE,
    humus: 0.5,
    nitrogen: 0.5,
    reward: { kind: 'species', species: 'earthworm', factor: 1.25 },
  },
  monoculture: { ...FREE, singleTree: true, reward: { kind: 'beetles', factor: 0.5 } },
  noPredators: {
    ...FREE,
    banned: ['fox', 'wolf'],
    wildGrazers: true,
    reward: { kind: 'overgrazing', factor: 0.75 },
  },
};

/** A trial is won by reaching this era under its constraint... */
export const TRIAL_GOAL_ERA: Era = 5;
/** ...which also gives this many dormant seeds. */
export const TRIAL_DORMANT_SEEDS = 3;
