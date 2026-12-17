import type { BurnRuleId } from './burn';
import type { RunReport } from './campaign';

/**
 * Pacing targets for the runs after the first (docs/design.md, "Parties enchaînées"),
 * with the reference rule (rate): each run shorter than the one before, about 10 to 13
 * hours by the fifth, without running away. One run varies by hours from seed to seed
 * (about half of it pure chance, through the oaks' lifespans), so the targets apply to
 * the mean of the reference seeds; each seed alone only has a wide safety net.
 */

/** The seeds the targets are set for: npm run sim:runs -- --seeds=1,2,3,4,5,6,7,8. */
export const TARGET_SEEDS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8];

/** Hours from the start of a run to its Fire, by run number: the mean over the seeds. */
export const RUN_HOURS: Readonly<Record<number, readonly [number, number]>> = {
  // 16 to 28 h since the simulated player buys water first (docs/decisions.md, 2026-12-12).
  2: [16, 28],
  3: [15, 25],
  // From 12 h: since nitrogen, run 4 burns near 12 h 50 on average, its Pyrophytia
  // unchanged at 11 h (docs/decisions.md, 2026-12-17).
  4: [12, 17],
  5: [10, 13],
};

/** A single seed may stray this share beyond each bound of its run's hours. */
export const SEED_MARGIN = 0.25;

/**
 * No runaway: from this run on, a run lasts on average at least this share of the one
 * before. The second run is free of it: the first seed bank purchases make the big jump.
 */
export const MIN_SHARE_OF_PREVIOUS = 0.6;
export const NO_RUNAWAY_FROM_RUN = 3;

export interface Campaign {
  readonly seed: number;
  readonly rule: BurnRuleId;
  readonly runs: readonly RunReport[];
}

export interface Check {
  readonly ok: boolean;
  readonly label: string;
  readonly detail: string;
}

/** Ash kept at the end of the campaign, per hour played. */
export function ashPerHour(runs: readonly RunReport[]): number {
  const seconds = runs.reduce((sum, run) => sum + run.seconds, 0);
  const ash = runs.at(-1)?.totalAsh ?? 0;
  return seconds > 0 ? ash / (seconds / 3600) : 0;
}

const hours = (seconds: number): string => `${(seconds / 3600).toFixed(1)} h`;

/** Mean seconds of the run with this number, over the campaigns that played it. */
export function meanSeconds(campaigns: readonly Campaign[], index: number): number | undefined {
  const runs = campaigns.flatMap((c) => c.runs.filter((run) => run.index === index));
  return runs.length === 0
    ? undefined
    : runs.reduce((sum, run) => sum + run.seconds, 0) / runs.length;
}

/** The targets, on the mean of the campaigns of the reference rule. */
export function checkMeans(campaigns: readonly Campaign[]): Check[] {
  const checks: Check[] = [];
  const count = Math.max(0, ...campaigns.map((c) => c.runs.length));
  const seeds = `${campaigns.length} seed${campaigns.length > 1 ? 's' : ''}`;
  for (let index = 2; index <= count; index++) {
    const mean = meanSeconds(campaigns, index);
    const previous = meanSeconds(campaigns, index - 1);
    if (mean === undefined || previous === undefined) {
      continue;
    }
    const range = RUN_HOURS[index];
    if (range !== undefined) {
      const [from, to] = range;
      const h = mean / 3600;
      checks.push({
        ok: h >= from && h <= to,
        label: `run ${index}: mean Fire at ${hours(mean)} (${seeds})`,
        detail: `target ${from} to ${to} h`,
      });
      // Each run shorter than the one before, up to the last run with a target: later,
      // runs settle around 7 to 9 hours.
      checks.push({
        ok: mean < previous,
        label: `run ${index}: mean shorter than run ${index - 1}`,
        detail: `${hours(mean)} after ${hours(previous)}`,
      });
    }
    if (index >= NO_RUNAWAY_FROM_RUN) {
      const share = mean / previous;
      checks.push({
        ok: share >= MIN_SHARE_OF_PREVIOUS,
        label: `run ${index}: mean ${Math.round(share * 100)} % of run ${index - 1}`,
        detail: `at least ${Math.round(MIN_SHARE_OF_PREVIOUS * 100)} %`,
      });
    }
  }
  return checks;
}

/** The safety net of one seed: each run burned, within its hours widened by SEED_MARGIN. */
export function checkSeedRuns(campaign: Campaign): Check[] {
  return campaign.runs.flatMap((run) => {
    const range = RUN_HOURS[run.index];
    if (range === undefined) {
      return [];
    }
    const from = range[0] * (1 - SEED_MARGIN);
    const to = range[1] * (1 + SEED_MARGIN);
    const h = run.seconds / 3600;
    return [
      {
        ok: run.burned && h >= from && h <= to,
        label: `seed ${campaign.seed}, run ${run.index}: Fire at ${hours(run.seconds)}`,
        detail: `safety net ${from} to ${to} h`,
      },
    ];
  });
}

/** An early Fire must not pay: less Ash per hour than the reference rule, seed for seed. */
export function checkEarlyLoses(rate: Campaign, early: Campaign): Check {
  const reference = ashPerHour(rate.runs);
  const hasty = ashPerHour(early.runs);
  return {
    ok: hasty < reference,
    label: `seed ${rate.seed}: early ${hasty.toFixed(2)} Ash/h vs rate ${reference.toFixed(2)}`,
    detail: 'early must give less',
  };
}

/** Every guardrail that the given campaigns allow to check. */
export function checkCampaigns(campaigns: readonly Campaign[]): Check[] {
  const rates = campaigns.filter((c) => c.rule === 'rate').sort((a, b) => a.seed - b.seed);
  const checks: Check[] = [...checkMeans(rates)];
  for (const rate of rates) {
    checks.push(...checkSeedRuns(rate));
  }
  for (const rate of rates) {
    const early = campaigns.find((c) => c.rule === 'early' && c.seed === rate.seed);
    if (early !== undefined) {
      checks.push(checkEarlyLoses(rate, early));
    }
  }
  return checks;
}
