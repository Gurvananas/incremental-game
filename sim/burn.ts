import { canBurn, getFireGains } from '../src/engine/prestige';
import type { GameState } from '../src/engine/state';
import { hasDiscovery } from '../src/engine/unlocks';

/**
 * When the simulated player lets the forest burn (docs/design.md, "Outillage").
 * - pyrophytia: as soon as Pyrophytia is known (the Fire's gain is doubled);
 * - rate: once Pyrophytia is known, when the Ash a Fire would give, per hour of the
 *   run, has not improved for an hour of play (the classic "best prestige rate");
 * - early: the same rate rule, allowed from Era IV, without waiting for Pyrophytia.
 */
export const BURN_RULES = ['pyrophytia', 'rate', 'early'] as const;
export type BurnRuleId = (typeof BURN_RULES)[number];

/** Decides, from the state and the real seconds since the run began, whether to burn now. */
export type BurnDecision = (state: GameState, second: number) => boolean;

/** The rule looks at the forest once per this many real seconds. */
const CHECK_EVERY = 60;
/** The rate rule burns once the best rate is this many real seconds old. */
export const RATE_PATIENCE = 3600;

/** The best Ash-per-second rate seen so far in a run, and when it was reached. */
export interface RateTracker {
  readonly best: number;
  readonly at: number;
}

export const NO_RATE: RateTracker = { best: 0, at: 0 };

/** Records the rate of a Fire now: Ash over the seconds played in this run. */
export function trackRate(tracker: RateTracker, ash: number, second: number): RateTracker {
  const rate = second > 0 ? ash / second : 0;
  return rate > tracker.best ? { best: rate, at: second } : tracker;
}

/** The rate stopped rising: no better rate for `patience` seconds. A run with no Ash never stalls. */
export function rateStalled(tracker: RateTracker, second: number, patience: number): boolean {
  return tracker.best > 0 && second - tracker.at >= patience;
}

function rateRule(ready: (state: GameState) => boolean): BurnDecision {
  let tracker = NO_RATE;
  return (state, second) => {
    if (second % CHECK_EVERY !== 0 || !ready(state)) {
      return false;
    }
    tracker = trackRate(tracker, getFireGains(state).ash, second);
    return rateStalled(tracker, second, RATE_PATIENCE);
  };
}

/** A fresh decision for one run: the rate rules remember the best rate they have seen. */
export function createBurnDecision(rule: BurnRuleId): BurnDecision {
  const pyrophytic = (state: GameState): boolean =>
    canBurn(state) && hasDiscovery(state, 'pyrophytia');
  switch (rule) {
    case 'pyrophytia':
      return (state, second) => second % CHECK_EVERY === 0 && pyrophytic(state);
    case 'rate':
      return rateRule(pyrophytic);
    case 'early':
      return rateRule(canBurn);
  }
}
