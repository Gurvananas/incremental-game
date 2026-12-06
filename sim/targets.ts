import type { BurnRuleId } from './burn';
import type { RunReport } from './campaign';

/**
 * Pacing targets for the runs after the first (docs/design.md, "Parties enchaînées"),
 * with the reference rule (rate), seeds 1 to 4: each run shorter than the one
 * before, about 10 to 13 hours by the fifth, without running away.
 */

/** Hours from the start of a run to its Fire, by run number (rule rate). */
export const RUN_HOURS: Readonly<Record<number, readonly [number, number]>> = {
  2: [20, 32],
  3: [15, 25],
  4: [13, 17],
  5: [10, 13],
};

/**
 * No runaway: from this run on, a run lasts at least this share of the one before.
 * The second run is free of it: the first seed bank purchases make the big jump.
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

/** The guardrails of one campaign of the reference rule. */
export function checkRuns(campaign: Campaign): Check[] {
  const checks: Check[] = [];
  campaign.runs.forEach((run, i) => {
    const range = RUN_HOURS[run.index];
    if (range !== undefined) {
      const [from, to] = range;
      const h = run.seconds / 3600;
      checks.push({
        ok: run.burned && h >= from && h <= to,
        label: `seed ${campaign.seed}, run ${run.index}: Fire at ${hours(run.seconds)}`,
        detail: `target ${from} to ${to} h`,
      });
    }
    const previous = campaign.runs[i - 1];
    // Each run shorter than the one before, up to the last run with a target: later,
    // runs settle around 8 to 9 hours.
    if (previous !== undefined && range !== undefined) {
      checks.push({
        ok: run.seconds < previous.seconds,
        label: `seed ${campaign.seed}, run ${run.index}: shorter than run ${previous.index}`,
        detail: `${hours(run.seconds)} after ${hours(previous.seconds)}`,
      });
    }
    if (previous !== undefined && run.index >= NO_RUNAWAY_FROM_RUN) {
      const share = run.seconds / previous.seconds;
      checks.push({
        ok: share >= MIN_SHARE_OF_PREVIOUS,
        label: `seed ${campaign.seed}, run ${run.index}: ${Math.round(share * 100)} % of run ${previous.index}`,
        detail: `at least ${Math.round(MIN_SHARE_OF_PREVIOUS * 100)} %`,
      });
    }
  });
  return checks;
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
  const checks: Check[] = [];
  for (const rate of campaigns.filter((c) => c.rule === 'rate')) {
    checks.push(...checkRuns(rate));
    const early = campaigns.find((c) => c.rule === 'early' && c.seed === rate.seed);
    if (early !== undefined) {
      checks.push(checkEarlyLoses(rate, early));
    }
  }
  return checks;
}
