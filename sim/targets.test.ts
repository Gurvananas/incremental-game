import { describe, expect, it } from 'vitest';
import type { RunReport } from './campaign';
import {
  ashPerHour,
  checkCampaigns,
  checkEarlyLoses,
  checkMeans,
  checkSeedRuns,
  meanSeconds,
  type Campaign,
} from './targets';

const HOUR = 3600;

function run(index: number, hours: number, totalAsh = 0): RunReport {
  return {
    index,
    seconds: hours * HOUR,
    burned: true,
    ruleBurned: true,
    milestones: { discoveries: {}, eras: {}, species: {}, longestWait: 0, longestWaitFrom: 0 },
    ash: 0,
    dormantSeeds: 0,
    biomass: 0,
    species: 0,
    totalAsh,
    perksBought: {},
    unspentSeeds: 0,
    violations: [],
  };
}

describe('ashPerHour', () => {
  it('divides the Ash kept at the end by the hours of every run', () => {
    expect(ashPerHour([run(1, 40, 80), run(2, 20, 200)])).toBe(200 / 60);
    expect(ashPerHour([])).toBe(0);
  });
});

const rate = (seed: number, hours: readonly number[]): Campaign => ({
  seed,
  rule: 'rate',
  runs: hours.map((h, i) => run(i + 1, h)),
});

describe('meanSeconds', () => {
  it('averages one run over the campaigns that played it', () => {
    const campaigns = [rate(1, [40, 20]), rate(2, [44, 30]), rate(3, [46])];
    expect(meanSeconds(campaigns, 1)).toBeCloseTo(((40 + 44 + 46) / 3) * HOUR);
    expect(meanSeconds(campaigns, 2)).toBe(25 * HOUR);
    expect(meanSeconds(campaigns, 3)).toBeUndefined();
  });
});

describe('checkMeans', () => {
  it('passes means within their hours, even when one seed strays', () => {
    // Run 2: 34 h alone is out of 16 to 28 h, the mean (27 h) is not.
    const campaigns = [rate(1, [40, 34, 18, 15, 12]), rate(2, [44, 20, 18, 14, 11])];
    expect(checkMeans(campaigns).every((c) => c.ok)).toBe(true);
  });

  it('fails a mean out of its hours, not shorter, or much shorter than the one before', () => {
    const campaigns = [rate(1, [40, 34, 16, 16.5]), rate(2, [44, 34, 16, 16.5])];
    const failed = checkMeans(campaigns).filter((c) => !c.ok);
    expect(failed.map((c) => c.label)).toEqual([
      'run 2: mean Fire at 34.0 h (2 seeds)',
      'run 3: mean 47 % of run 2',
      'run 4: mean shorter than run 3',
    ]);
  });

  it('lets the second run be much shorter than the first', () => {
    // 48 % of the first run: allowed, the first purchases make the big jump.
    expect(checkMeans([rate(1, [46, 22])]).every((c) => c.ok)).toBe(true);
  });

  it('lets the runs after the last target settle, without running away', () => {
    const settled = [rate(1, [40, 26, 18, 15, 12, 10, 10.5])];
    expect(checkMeans(settled).every((c) => c.ok)).toBe(true);
    const runaway = [rate(1, [40, 26, 18, 15, 12, 10, 5])];
    expect(
      checkMeans(runaway)
        .filter((c) => !c.ok)
        .map((c) => c.label),
    ).toEqual(['run 7: mean 50 % of run 6']);
  });
});

describe('checkSeedRuns', () => {
  it('only fails a seed well beyond the hours of its run, or a run that did not burn', () => {
    const wide = rate(1, [40, 34, 30, 21, 16]);
    expect(checkSeedRuns(wide).every((c) => c.ok)).toBe(true);
    const broken = rate(1, [40, 41, 11, 15, 12]);
    expect(
      checkSeedRuns(broken)
        .filter((c) => !c.ok)
        .map((c) => c.label),
    ).toEqual(['seed 1, run 2: Fire at 41.0 h', 'seed 1, run 3: Fire at 11.0 h']);
    const unburned = { ...rate(1, [40]), runs: [{ ...run(2, 25), burned: false }] };
    expect(checkSeedRuns(unburned)[0]?.ok).toBe(false);
  });
});

describe('checkEarlyLoses', () => {
  it('fails when burning early gives more Ash per hour', () => {
    const rate = { seed: 1, rule: 'rate', runs: [run(1, 40, 80)] } as const;
    expect(checkEarlyLoses(rate, { seed: 1, rule: 'early', runs: [run(1, 10, 10)] }).ok).toBe(true);
    expect(checkEarlyLoses(rate, { seed: 1, rule: 'early', runs: [run(1, 10, 30)] }).ok).toBe(
      false,
    );
  });
});

describe('checkCampaigns', () => {
  it('compares early with rate on the same seed only, and ignores other rules', () => {
    const checks = checkCampaigns([
      { seed: 1, rule: 'rate', runs: [run(1, 40, 80)] },
      { seed: 2, rule: 'early', runs: [run(1, 10, 99)] },
      { seed: 1, rule: 'pyrophytia', runs: [run(1, 40), run(2, 50)] },
    ]);
    expect(checks).toEqual([]);
  });

  it('checks the mean of the rate campaigns, then the safety net of each seed', () => {
    const labels = checkCampaigns([rate(2, [44, 20]), rate(1, [40, 30])]).map((c) => c.label);
    expect(labels).toEqual([
      'run 2: mean Fire at 25.0 h (2 seeds)',
      'run 2: mean shorter than run 1',
      'seed 1, run 2: Fire at 30.0 h',
      'seed 2, run 2: Fire at 20.0 h',
    ]);
  });
});
