import { describe, expect, it } from 'vitest';
import { PLANT_IDS, type PlantId } from '../../data/plants';
import { noPlants, type Seedling } from '../../engine/state';
import {
  LAYERS,
  LAYER_KINDS,
  LOW_CAP,
  TREE_CAP,
  capOf,
  hash01,
  layoutBand,
  place,
  shownCounts,
  type Silhouette,
} from './layout';

type Counts = Partial<Record<PlantId, number>>;

function forest(adults: Counts, growing: Counts = {}) {
  const plants = { ...noPlants(), ...adults };
  const seedlings: Seedling[] = Object.entries(growing).flatMap(([plant, count]) =>
    Array.from({ length: count }, () => ({ plant: plant as PlantId, daysLeft: 50 })),
  );
  return { plants, seedlings };
}

/** Roughly the forest of a first Fire (simulator, seed 1, 35 h 47). */
const FIRST_FIRE: Counts = {
  grass: 31,
  moss: 31,
  lichen: 31,
  clover: 31,
  flowers: 31,
  pond: 13,
  brambles: 23,
  bank: 30,
  hazel: 123,
  birch: 11,
  pine: 12,
  fungi: 9,
  hollowStump: 12,
  deadwoodPile: 1,
  oak: 10,
  beech: 12,
  motherTree: 12,
  venerable: 12,
  sacredGrove: 2,
};

const key = (s: Silhouette): string => `${s.plant}#${s.slot}`;

describe('band layout', () => {
  it('puts every plantation in exactly one layer', () => {
    const listed = LAYERS.flatMap((layer) => LAYER_KINDS[layer]);
    expect([...listed].sort()).toEqual([...PLANT_IDS].sort());
  });

  it('is empty on bare ground', () => {
    expect(layoutBand(forest({}))).toEqual([]);
  });

  it('gives the same picture for the same forest', () => {
    const state = forest(FIRST_FIRE, { oak: 3, hazel: 5 });
    expect(layoutBand(state)).toEqual(layoutBand(structuredClone(state)));
  });

  it('draws one silhouette per adult, up to the cap of its kind', () => {
    const silhouettes = layoutBand(forest(FIRST_FIRE));
    const count = (plant: PlantId): number => silhouettes.filter((s) => s.plant === plant).length;
    expect(count('hazel')).toBe(LOW_CAP);
    expect(count('pond')).toBe(13);
    expect(count('oak')).toBe(10);
    expect(count('venerable')).toBe(TREE_CAP);
    expect(count('deadwoodPile')).toBe(1);
    for (const id of PLANT_IDS) {
      expect(count(id)).toBeLessThanOrEqual(capOf(id));
    }
    expect(capOf('beech')).toBe(TREE_CAP);
    expect(capOf('hazel')).toBe(LOW_CAP);
  });

  it('keeps every silhouette in place when one more plantation comes', () => {
    const before = layoutBand(forest({ oak: 4, grass: 7, hazel: 2 }, { oak: 1 }));
    for (const more of [
      forest({ oak: 4, grass: 7, hazel: 3 }, { oak: 1 }),
      forest({ oak: 4, grass: 8, hazel: 2 }, { oak: 1 }),
      forest({ oak: 4, grass: 7, hazel: 2 }, { oak: 2 }),
      forest({ oak: 4, grass: 7, hazel: 2, birch: 1 }, { oak: 1 }),
    ]) {
      const after = new Map(layoutBand(more).map((s) => [`${key(s)}${s.sprout}`, s]));
      for (const silhouette of before) {
        expect(after.get(`${key(silhouette)}${silhouette.sprout}`)).toEqual(silhouette);
      }
    }
  });

  it('grows a sprout into its tree where it stands', () => {
    const sapling = layoutBand(forest({ oak: 2 }, { oak: 1 })).find((s) => s.sprout);
    const tree = layoutBand(forest({ oak: 3 })).find((s) => s.slot === 2);
    expect(sapling?.slot).toBe(2);
    expect(tree?.sprout).toBe(false);
    expect(tree?.x).toBe(sapling?.x);
    expect(tree?.ground).toBe(sapling?.ground);
    expect(sapling?.height).toBeLessThan(tree?.height ?? 0);
  });

  it('shows seedlings only in the places left under the cap', () => {
    const shown = shownCounts(forest({ oak: 10, hazel: 30 }, { oak: 5, hazel: 4, grass: 2 }));
    expect(shown.oak).toEqual({ adults: 10, sprouts: 2 });
    expect(shown.hazel).toEqual({ adults: LOW_CAP, sprouts: 0 });
    expect(shown.grass).toEqual({ adults: 0, sprouts: 2 });
  });

  it('draws layer by layer, kind by kind, then by number', () => {
    const order = layoutBand(forest(FIRST_FIRE, { birch: 1 })).map(
      (s) => `${LAYERS.indexOf(s.layer)}/${LAYER_KINDS[s.layer].indexOf(s.plant)}/${s.slot}`,
    );
    const sorted = [...order].sort((a, b) => {
      const [la, ka, sa] = a.split('/').map(Number) as [number, number, number];
      const [lb, kb, sb] = b.split('/').map(Number) as [number, number, number];
      return la - lb || ka - kb || sa - sb;
    });
    expect(order).toEqual(sorted);
  });

  it('keeps every silhouette inside the band, the back one behind the front', () => {
    const silhouettes = layoutBand(forest(FIRST_FIRE, { oak: 2, grass: 3 }));
    for (const s of silhouettes) {
      expect(s.x).toBeGreaterThan(0);
      expect(s.x).toBeLessThan(1);
      expect(s.height).toBeGreaterThan(0);
      expect(s.ground - s.height).toBeGreaterThan(0);
      expect(s.ground).toBeLessThanOrEqual(1);
    }
    const grounds = (layer: string): number[] =>
      silhouettes.filter((s) => s.layer === layer).map((s) => s.ground);
    expect(Math.max(...grounds('back'))).toBeLessThan(Math.min(...grounds('middle')));
    expect(Math.max(...grounds('middle'))).toBeLessThan(Math.min(...grounds('front')));
  });

  it('spreads each kind across the band', () => {
    for (const plant of ['oak', 'grass', 'pond'] as const) {
      const xs = Array.from({ length: capOf(plant) }, (_, slot) => place(plant, slot, false).x);
      const sorted = [...xs].sort((a, b) => a - b);
      const gaps = sorted.slice(1).map((x, i) => x - (sorted[i] as number));
      const widest = Math.max(...gaps, sorted[0] as number, 1 - (sorted.at(-1) as number));
      expect(widest).toBeLessThan(0.25);
    }
  });

  it('mirrors about half of the silhouettes and gives a third the rare details', () => {
    for (const plant of ['venerable', 'hazel', 'grass'] as const) {
      const all = Array.from({ length: 300 }, (_, slot) => place(plant, slot, false));
      const mirrored = all.filter((s) => s.mirrored).length / all.length;
      const rare = all.filter((s) => s.rare).length / all.length;
      expect(mirrored).toBeGreaterThan(0.4);
      expect(mirrored).toBeLessThan(0.6);
      expect(rare).toBeGreaterThan(0.25);
      expect(rare).toBeLessThan(0.42);
    }
  });

  it('hashes texts to fixed numbers in [0, 1)', () => {
    expect(hash01('oak#3')).toBe(hash01('oak#3'));
    expect(hash01('oak#3')).not.toBe(hash01('oak#4'));
    for (const text of ['', 'a', 'grass#0:x', 'venerable#11:size']) {
      expect(hash01(text)).toBeGreaterThanOrEqual(0);
      expect(hash01(text)).toBeLessThan(1);
    }
  });
});
