import { SPECIES, SPECIES_IDS, type SpeciesId } from '../../data/species';
import type { Season } from '../../data/time';
import type { GameState } from '../../engine/state';
import { GOLDEN_STEP, hash01 } from './layout';

/**
 * Where the animals of the forest show in the illustrated band. Display only: these
 * numbers shape the picture, never the game. Like the plantations, each animal's place
 * comes from its species and number alone: an arrival never moves the others.
 */

/** Earthworms and ants live underground: the band does not show them. */
export type FaunaId = Exclude<SpeciesId, 'earthworm' | 'ant'>;
export const FAUNA_IDS: readonly FaunaId[] = SPECIES_IDS.filter(
  (id): id is FaunaId => id !== 'earthworm' && id !== 'ant',
);

/**
 * Where an animal stands: on the ground among the shrubs, flying in the sky, low over the
 * flowers, or floating in the air (fireflies). Even the chamois stays on the ground: the
 * far hills hide behind the shrubs of a forest old enough to have them.
 */
export type FaunaZone = 'ground' | 'sky' | 'low' | 'air';
export const FAUNA_ZONES: readonly FaunaZone[] = ['sky', 'ground', 'low', 'air'];

/** How an animal moves (style.css): insects hover, birds glide, fireflies glow on and off. */
export type FaunaMotion = 'still' | 'hover' | 'glide' | 'twinkle';

interface FaunaLook {
  readonly zone: FaunaZone;
  /** Out of the band's height. */
  readonly height: number;
  /** Most of this species shown at once. */
  readonly cap: number;
  readonly motion: FaunaMotion;
}

export const FAUNA: Readonly<Record<FaunaId, FaunaLook>> = {
  bee: { zone: 'low', height: 0.03, cap: 5, motion: 'hover' },
  butterfly: { zone: 'low', height: 0.045, cap: 5, motion: 'hover' },
  tit: { zone: 'sky', height: 0.045, cap: 4, motion: 'glide' },
  hedgehog: { zone: 'ground', height: 0.05, cap: 4, motion: 'still' },
  rabbit: { zone: 'ground', height: 0.075, cap: 4, motion: 'still' },
  fox: { zone: 'ground', height: 0.1, cap: 4, motion: 'still' },
  woodpecker: { zone: 'sky', height: 0.055, cap: 4, motion: 'glide' },
  squirrel: { zone: 'ground', height: 0.08, cap: 4, motion: 'still' },
  jay: { zone: 'sky', height: 0.06, cap: 4, motion: 'glide' },
  roeDeer: { zone: 'ground', height: 0.2, cap: 3, motion: 'still' },
  tawnyOwl: { zone: 'sky', height: 0.075, cap: 4, motion: 'glide' },
  wolf: { zone: 'ground', height: 0.13, cap: 3, motion: 'still' },
  firefly: { zone: 'air', height: 0.025, cap: 8, motion: 'twinkle' },
  beaver: { zone: 'ground', height: 0.07, cap: 3, motion: 'still' },
  heron: { zone: 'ground', height: 0.22, cap: 3, motion: 'still' },
  chamois: { zone: 'ground', height: 0.09, cap: 3, motion: 'still' },
};

/** Foot of the animals of each zone, out of the band's height from the top: [highest, lowest]. */
const ZONE_GROUNDS: Readonly<Record<FaunaZone, readonly [number, number]>> = {
  sky: [0.2, 0.5],
  ground: [0.925, 0.96],
  low: [0.8, 0.92],
  air: [0.5, 0.9],
};

/** Each animal is a little smaller or bigger than the others of its species. */
const SIZE_RANGE = [0.88, 1.1] as const;
/** Centres stay this far from the left and right edges. */
const SIDE_MARGIN = 0.02;
/** How far an animal strays from its even spot, as a share of the band's width. */
const JITTER = 0.06;
/** Share of the animals drawn as a mirror image (walking or flying the other way). */
const MIRROR_SHARE = 0.5;
/** Share of the animals that show the rare details of their drawing (a roebuck's antlers). */
const RARE_SHARE = 0.5;

/** The white stag of the rare event stands in the open, in front of the shrubs. */
export const WHITE_STAG = { x: 0.62, ground: 0.955, height: 0.36 } as const;

export interface Animal {
  readonly species: FaunaId;
  /** Number of this one among its species, from 0. */
  readonly slot: number;
  readonly zone: FaunaZone;
  /** Centre, out of the band's width from the left. */
  readonly x: number;
  /** Foot, out of the band's height from the top. */
  readonly ground: number;
  /** Out of the band's height. */
  readonly height: number;
  readonly mirrored: boolean;
  readonly rare: boolean;
  /** Where in its motion the animal starts, from 0 to 1: they do not all move together. */
  readonly phase: number;
}

/** Animals shown for a population: one, then one more each time it doubles. */
export function animalsShown(population: number, cap: number): number {
  return population < 1 ? 0 : Math.min(cap, 1 + Math.floor(Math.log2(population)));
}

/** Out and about this season: not asleep in winter, and in its season if it has one. */
export function isAbout(species: FaunaId, season: Season): boolean {
  const def = SPECIES[species];
  if (def.hibernates && season === 'winter') {
    return false;
  }
  return def.activeSeason === null || def.activeSeason === season;
}

/** Animals drawn for each species this season. */
export function faunaCounts(
  state: Pick<GameState, 'animals'>,
  season: Season,
): Record<FaunaId, number> {
  const counts = {} as Record<FaunaId, number>;
  for (const id of FAUNA_IDS) {
    counts[id] = isAbout(id, season) ? animalsShown(state.animals[id], FAUNA[id].cap) : 0;
  }
  return counts;
}

/** The place of one animal: depends on its species and number only. */
export function placeAnimal(species: FaunaId, slot: number): Animal {
  const { zone, height } = FAUNA[species];
  const key = `fauna:${species}#${slot}`;
  const even =
    hash01(`fauna:${species}`) + slot * GOLDEN_STEP + (hash01(`${key}:x`) - 0.5) * JITTER;
  const [high, low] = ZONE_GROUNDS[zone];
  const size = SIZE_RANGE[0] + (SIZE_RANGE[1] - SIZE_RANGE[0]) * hash01(`${key}:size`);
  return {
    species,
    slot,
    zone,
    x: SIDE_MARGIN + (even - Math.floor(even)) * (1 - 2 * SIDE_MARGIN),
    ground: high + (low - high) * hash01(`${key}:y`),
    height: height * size,
    mirrored: hash01(`${key}:mirror`) < MIRROR_SHARE,
    rare: hash01(`${key}:rare`) < RARE_SHARE,
    phase: hash01(`${key}:phase`),
  };
}

/** The white stag walks in during its rare event, and leaves with it. */
export function showsWhiteStag(state: Pick<GameState, 'windfall'>): boolean {
  return state.windfall?.kind === 'whiteStag';
}

/** The bolt of a fertile storm stays in the sky while its event waits. */
export function showsFertileBolt(state: Pick<GameState, 'weatherWindfall'>): boolean {
  return state.weatherWindfall?.kind === 'fertileStorm';
}
