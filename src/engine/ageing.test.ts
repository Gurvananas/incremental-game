import { describe, expect, it } from 'vitest';
import { LIFESPAN_SPREAD } from '../data/forest';
import { PLANTS } from '../data/plants';
import { ASH_AGEING_PER_POINT } from '../data/prestige';
import { SECONDS_PER_DAY } from '../data/time';
import { drawLifespan } from './daily';
import { ashAgeing } from './prestige';
import { deserialize, serialize } from './save';
import { makeState } from './testing';
import { advance } from './tick';

const oakLife = PLANTS.oak.lifespanDays;
const shortest = oakLife * (1 - LIFESPAN_SPREAD);
const longest = oakLife * (1 + LIFESPAN_SPREAD);
/** Whole days at a time, so long spans stay quick to simulate. */
const withAsh = (state: ReturnType<typeof makeState>, ash: number) => ({
  ...state,
  legacy: { ...state.legacy, ash },
});
const days = (state: ReturnType<typeof makeState>, count: number) =>
  advance(state, count * SECONDS_PER_DAY, SECONDS_PER_DAY * 5);

describe('trees growing old', () => {
  it('a lifespan is drawn within the spread around the average', () => {
    expect(drawLifespan('oak', 0)).toBeCloseTo(shortest);
    expect(drawLifespan('oak', 1)).toBeCloseTo(longest);
    expect(drawLifespan('oak', 0.5)).toBeCloseTo(oakLife);
  });

  it('no oak grows old before the shortest lifespan, every oak by the longest', () => {
    // Calm, sheltered oaks: no storm or lightning in a test this long is guaranteed,
    // so count oaks that are old or gone, against those still young.
    const state = makeState({ plants: { oak: 20 } });
    const early = days(state, shortest - 10);
    expect(early.old.oak).toBe(0);
    expect(early.ageing.filter((tree) => tree.plant === 'oak')).toHaveLength(early.plants.oak);
    const late = days(early, longest - shortest + 20);
    expect(late.ageing.filter((tree) => tree.plant === 'oak')).toHaveLength(0);
  });

  it('Ash makes oaks, and only oaks, grow old faster', () => {
    const ashen = withAsh(makeState(), 250);
    expect(ashAgeing(makeState({}), 'oak')).toBe(1);
    expect(ashAgeing(ashen, 'oak')).toBeCloseTo(1 + 250 * ASH_AGEING_PER_POINT);
    expect(ashAgeing(ashen, 'birch')).toBe(1);
  });

  it('with Ash, an oak grows old before the shortest lifespan of a bare forest', () => {
    const ash = 250;
    const quicker = withAsh(makeState({ plants: { oak: 20 } }), ash);
    const early = days(quicker, longest / (1 + ash * ASH_AGEING_PER_POINT) + 20);
    expect(early.ageing.filter((tree) => tree.plant === 'oak')).toHaveLength(0);
  });

  it('keeps one entry per young adult tree, whatever takes trees away', () => {
    const state = days(makeState({ plants: { birch: 10, oak: 5 } }), 1);
    expect(state.ageing).toHaveLength(15);
    const cut = days({ ...state, plants: { ...state.plants, birch: 4 } }, 1);
    expect(cut.ageing.filter((tree) => tree.plant === 'birch')).toHaveLength(4);
  });

  it('a save from before v0.5 gives its young trees ages spread over a lifespan', () => {
    const state = makeState({ plants: { oak: 4 } });
    const older: Record<string, unknown> = { ...state };
    delete older.ageing;
    const loaded = deserialize(JSON.stringify({ version: 1, savedAt: 0, state: older })).state;
    expect(loaded.ageing).toHaveLength(4);
    for (const tree of loaded.ageing) {
      expect(tree.daysLeft).toBeGreaterThan(0);
      expect(tree.daysLeft).toBeLessThan(longest);
    }
    expect(deserialize(serialize(loaded, 0)).state.ageing).toEqual(loaded.ageing);
  });
});
