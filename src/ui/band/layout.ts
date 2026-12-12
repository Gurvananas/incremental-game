import { PLANT_IDS, type PlantId } from '../../data/plants';
import type { GameState } from '../../engine/state';

/**
 * Where each plantation stands in the illustrated band. Display only: these numbers
 * shape the picture, never the game. Every place comes from the plantation's kind and
 * number alone, so a new plantation never moves the others and a reload changes nothing.
 */

export type Layer = 'back' | 'middle' | 'front';
export const LAYERS: readonly Layer[] = ['back', 'middle', 'front'];

/** Kinds of each layer, in drawing order: the first one is drawn behind the others. */
export const LAYER_KINDS: Readonly<Record<Layer, readonly PlantId[]>> = {
  back: ['venerable', 'motherTree', 'beech', 'oak', 'pine', 'birch'],
  middle: ['hazel', 'sacredGrove', 'bank', 'hollowStump', 'deadwoodPile', 'brambles', 'fungi'],
  front: ['pond', 'flowers', 'grass', 'clover', 'lichen', 'moss'],
};

/** Most silhouettes shown per kind: trees stand in the back layer. */
export const TREE_CAP = 12;
export const LOW_CAP = 20;

/** Height of a full-grown silhouette, out of the band's height. */
const HEIGHTS: Readonly<Record<PlantId, number>> = {
  venerable: 0.8,
  motherTree: 0.74,
  beech: 0.64,
  oak: 0.62,
  pine: 0.58,
  birch: 0.52,
  hazel: 0.3,
  sacredGrove: 0.24,
  bank: 0.12,
  hollowStump: 0.15,
  deadwoodPile: 0.11,
  brambles: 0.15,
  fungi: 0.08,
  pond: 0.075,
  flowers: 0.13,
  grass: 0.1,
  clover: 0.065,
  lichen: 0.075,
  moss: 0.05,
};

/** Ground line of each layer, out of the band's height from the top: [nearest to the sky, lowest]. */
const GROUNDS: Readonly<Record<Layer, readonly [number, number]>> = {
  back: [0.855, 0.885],
  middle: [0.915, 0.94],
  front: [0.965, 0.99],
};

/** A seedling shows as a sprout this tall, or less for a plant that stays small. */
const SPROUT_HEIGHT = 0.1;
const SPROUT_SHARE = 0.7;
/**
 * Each silhouette is a little smaller or bigger than the others of its kind: shrubs and
 * low plants vary more, so that twenty of them do not look like a hedge.
 */
const SIZE_RANGES: Readonly<Record<Layer, readonly [number, number]>> = {
  back: [0.86, 1.08],
  middle: [0.72, 1.12],
  front: [0.8, 1.12],
};
/** Nothing grows through the top of the band. */
const SKY_MARGIN = 0.02;
/** Centres stay this far from the left and right edges. */
const SIDE_MARGIN = 0.015;
/** How far a silhouette strays from its even spot, as a share of the band's width. */
const JITTERS: Readonly<Record<Layer, number>> = { back: 0.03, middle: 0.05, front: 0.05 };
/** Share of the silhouettes drawn as a mirror image. */
const MIRROR_SHARE = 0.5;
/** Share of the silhouettes that show the rare details of their drawing (a dead limb). */
const RARE_SHARE = 1 / 3;
/** Golden ratio step: the n-th one of a kind always lands in the widest gap left. */
export const GOLDEN_STEP = (Math.sqrt(5) - 1) / 2;

export interface Silhouette {
  readonly plant: PlantId;
  /** Number of this one among its kind, from 0. */
  readonly slot: number;
  /** A seedling, not an adult yet. */
  readonly sprout: boolean;
  readonly layer: Layer;
  /** Centre, out of the band's width from the left. */
  readonly x: number;
  /** Foot, out of the band's height from the top. */
  readonly ground: number;
  /** Out of the band's height. */
  readonly height: number;
  /** Drawn as a mirror image. */
  readonly mirrored: boolean;
  /** Shows the rare details of its drawing. */
  readonly rare: boolean;
}

/** How many silhouettes of a kind are drawn: adults first, then sprouts. */
export interface Shown {
  readonly adults: number;
  readonly sprouts: number;
}

const LAYER_OF = Object.fromEntries(
  LAYERS.flatMap((layer) => LAYER_KINDS[layer].map((plant) => [plant, layer])),
) as Readonly<Record<PlantId, Layer>>;

export function layerOf(plant: PlantId): Layer {
  return LAYER_OF[plant];
}

export function capOf(plant: PlantId): number {
  return layerOf(plant) === 'back' ? TREE_CAP : LOW_CAP;
}

/** A fixed number in [0, 1) for a text: the same text always gives the same number. */
export function hash01(text: string): number {
  // FNV-1a, then a final mix so that close texts land far apart.
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}

function between([low, high]: readonly [number, number], share: number): number {
  return low + (high - low) * share;
}

/** The silhouette of one plantation: depends on its kind and number only. */
export function place(plant: PlantId, slot: number, sprout: boolean): Silhouette {
  const layer = layerOf(plant);
  const key = `${plant}#${slot}`;
  const even = hash01(plant) + slot * GOLDEN_STEP + (hash01(`${key}:x`) - 0.5) * JITTERS[layer];
  const x = SIDE_MARGIN + (even - Math.floor(even)) * (1 - 2 * SIDE_MARGIN);
  const ground = between(GROUNDS[layer], hash01(`${key}:y`));
  const adult = HEIGHTS[plant] * between(SIZE_RANGES[layer], hash01(`${key}:size`));
  const height = Math.min(
    sprout ? Math.min(SPROUT_HEIGHT, HEIGHTS[plant] * SPROUT_SHARE) : adult,
    ground - SKY_MARGIN,
  );
  const mirrored = hash01(`${key}:mirror`) < MIRROR_SHARE;
  const rare = hash01(`${key}:rare`) < RARE_SHARE;
  return { plant, slot, sprout, layer, x, ground, height, mirrored, rare };
}

/**
 * Silhouettes drawn for each kind. A seedling takes the place of the adult it will
 * become, so a sprout turns into its tree where it stands.
 */
export function shownCounts(
  state: Pick<GameState, 'plants' | 'seedlings'>,
): Record<PlantId, Shown> {
  const seedlings = {} as Record<PlantId, number>;
  for (const id of PLANT_IDS) {
    seedlings[id] = 0;
  }
  for (const seedling of state.seedlings) {
    seedlings[seedling.plant] += 1;
  }
  const shown = {} as Record<PlantId, Shown>;
  for (const id of PLANT_IDS) {
    const cap = capOf(id);
    const adults = Math.min(state.plants[id], cap);
    shown[id] = { adults, sprouts: Math.min(state.plants[id] + seedlings[id], cap) - adults };
  }
  return shown;
}

/** Every silhouette of the band, in drawing order: layer, kind, then number. */
export function layoutBand(state: Pick<GameState, 'plants' | 'seedlings'>): Silhouette[] {
  const shown = shownCounts(state);
  return LAYERS.flatMap((layer) =>
    LAYER_KINDS[layer].flatMap((plant) => {
      const { adults, sprouts } = shown[plant];
      return Array.from({ length: adults + sprouts }, (_, slot) =>
        place(plant, slot, slot >= adults),
      );
    }),
  );
}
