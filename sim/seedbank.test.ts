import { describe, expect, it } from 'vitest';
import { PERKS } from '../src/data/prestige';
import { createInitialState } from '../src/engine/state';
import { nextRandom } from '../src/engine/rng';
import {
  afterDraws,
  replaySpread,
  summarise,
  VARIANTS,
  variantCost,
  withVariant,
  type Replay,
  type Variant,
} from './seedbank';

describe('seed bank variants', () => {
  it('cost each level of their advantage', () => {
    expect(variantCost({ perk: null, levels: 0 })).toBe(0);
    expect(variantCost({ perk: 'deepRoots', levels: 5 })).toBe(5 * PERKS.deepRoots.cost);
  });

  it('buy exactly the advantage and leave no dormant seed', () => {
    const reborn = createInitialState(1);
    const rich = { ...reborn, legacy: { ...reborn.legacy, dormantSeeds: 40 } };
    for (const variant of VARIANTS) {
      const state = withVariant(rich, variant);
      expect(state.legacy.dormantSeeds).toBe(0);
      const bought = Object.entries(state.legacy.perks).filter(([, level]) => level > 0);
      expect(bought).toEqual(variant.perk === null ? [] : [[variant.perk, variant.levels]]);
    }
  });

  it('applies head starts as a purchase does', () => {
    const state = withVariant(createInitialState(1), { perk: 'fertileSoil', levels: 1 });
    expect(state.plants.lichen).toBeGreaterThan(0);
  });
});

const none: Variant = { perk: null, levels: 0 };
const soil: Variant = { perk: 'fertileSoil', levels: 1 };
const replay = (seed: number, variant: Variant, shift: number, hours: number): Replay => ({
  seed,
  variant,
  shift,
  pyrophytia: hours * 3600,
  eras: { 5: 3 * 3600, 6: hours * 1800 },
  violations: 0,
});

describe('afterDraws', () => {
  it('moves the RNG on by that many draws, and nothing else', () => {
    const state = createInitialState(1);
    expect(afterDraws(state, 0)).toBe(state);
    const moved = afterDraws(state, 2);
    expect(moved.rng).toBe(nextRandom(nextRandom(state.rng)[1])[1]);
    expect({ ...moved, rng: state.rng }).toEqual(state);
  });
});

describe('summarise', () => {
  it('compares the mean of the replays with the mean of the reference replays', () => {
    const replays = [
      replay(1, none, 0, 30),
      replay(1, none, 1, 26),
      replay(1, soil, 0, 25),
      replay(1, soil, 1, 23),
      replay(2, none, 0, 20),
      replay(2, soil, 0, 21),
    ];
    const [reference, fertile] = summarise(replays, [1, 2]);
    expect(reference?.meanSaved).toBe(0);
    expect(fertile?.bySeed[1]).toBe(24 * 3600);
    // Seed 1: 28 h against 24 h; seed 2: 20 h against 21 h.
    expect(fertile?.saved).toEqual([4, -1]);
    expect(fertile?.meanSaved).toBe(1.5);
    expect(fertile?.error).toBeCloseTo(2.5);
    expect(fertile?.faster).toBe(1);
    expect(fertile?.cost).toBe(PERKS.fertileSoil.cost);
    expect(fertile?.eras[5]).toBe(3 * 3600);
  });

  it('only lists the advantages that were played', () => {
    const names = summarise([replay(1, none, 0, 30)], [1]).map((s) => s.variant.perk);
    expect(names).toEqual([null]);
  });
});

describe('replaySpread', () => {
  it('pools the spread of each seed around its own mean', () => {
    const replays = [
      replay(1, none, 0, 30),
      replay(1, none, 1, 26),
      replay(2, none, 0, 20),
      replay(2, none, 1, 22),
    ];
    // Squares: 4 + 4 + 1 + 1 over 2 degrees of freedom.
    expect(replaySpread(replays, none, [1, 2])).toBeCloseTo(Math.sqrt(5));
    expect(replaySpread([replay(1, none, 0, 30)], none, [1])).toBeNaN();
  });
});
