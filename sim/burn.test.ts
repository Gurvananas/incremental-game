import { describe, expect, it } from 'vitest';
import { createInitialState } from '../src/engine/state';
import { NO_RATE, createBurnDecision, rateStalled, trackRate } from './burn';

describe('trackRate', () => {
  it('keeps the best Ash per second and when it was reached', () => {
    let tracker = trackRate(NO_RATE, 10, 100);
    expect(tracker).toEqual({ best: 0.1, at: 100 });
    tracker = trackRate(tracker, 30, 200);
    expect(tracker).toEqual({ best: 0.15, at: 200 });
    // 40 Ash at 400 s is 0.1 per second: worse, so the best stays.
    expect(trackRate(tracker, 40, 400)).toBe(tracker);
  });

  it('ignores the very first second', () => {
    expect(trackRate(NO_RATE, 5, 0)).toBe(NO_RATE);
  });
});

describe('rateStalled', () => {
  it('stalls once the best rate is old enough', () => {
    const tracker = { best: 0.1, at: 1000 };
    expect(rateStalled(tracker, 1999, 1000)).toBe(false);
    expect(rateStalled(tracker, 2000, 1000)).toBe(true);
  });

  it('never stalls a run that would give no Ash', () => {
    expect(rateStalled(NO_RATE, 1e6, 1000)).toBe(false);
  });
});

describe('createBurnDecision', () => {
  it('never burns a forest that cannot burn yet', () => {
    const state = createInitialState(1);
    for (const rule of ['pyrophytia', 'rate', 'early'] as const) {
      expect(createBurnDecision(rule)(state, 3600)).toBe(false);
    }
  });
});
