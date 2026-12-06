import { describe, expect, it } from 'vitest';
import type { RunReport } from './campaign';
import { ashPerHour, checkCampaigns, checkEarlyLoses, checkRuns } from './targets';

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

describe('checkRuns', () => {
  it('passes runs within their hours that do not run away', () => {
    const runs = [run(1, 40), run(2, 26), run(3, 18), run(4, 15), run(5, 12)];
    expect(checkRuns({ seed: 1, rule: 'rate', runs }).every((c) => c.ok)).toBe(true);
  });

  it('fails a run out of its hours, and a run much shorter than the one before', () => {
    const runs = [run(1, 40), run(2, 34), run(3, 16), run(4, 16.5)];
    const failed = checkRuns({ seed: 1, rule: 'rate', runs }).filter((c) => !c.ok);
    expect(failed.map((c) => c.label)).toEqual([
      'seed 1, run 2: Fire at 34.0 h',
      'seed 1, run 3: 47 % of run 2',
      'seed 1, run 4: shorter than run 3',
    ]);
  });

  it('lets the runs after the last target settle', () => {
    const runs = [
      run(1, 40),
      run(2, 26),
      run(3, 18),
      run(4, 15),
      run(5, 12),
      run(6, 10),
      run(7, 10.5),
    ];
    expect(checkRuns({ seed: 1, rule: 'rate', runs }).every((c) => c.ok)).toBe(true);
  });

  it('lets the second run be much shorter than the first', () => {
    const runs = [run(1, 46), run(2, 22)];
    // 48 % of the first run: allowed, the first purchases make the big jump.
    expect(checkRuns({ seed: 1, rule: 'rate', runs }).every((c) => c.ok)).toBe(true);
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
});
