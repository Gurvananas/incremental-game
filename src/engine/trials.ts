import { EARLY_SPIRIT_DISCOVERY, EARLY_SPIRIT_ERA, TRIAL_ASH_SHARE } from '../data/prestige';
import type { PlantId } from '../data/plants';
import type { ResourceId } from '../data/resources';
import type { SpeciesId } from '../data/species';
import {
  TRIALS,
  TRIAL_DORMANT_SEEDS,
  TRIAL_GOAL_ERA,
  type TrialDef,
  type TrialReward,
} from '../data/trials';
import type { GameState } from './state';
import { getEra } from './unlocks';

/** Trials (constrained runs) and their permanent rewards; the early spirit perk. */

/** The constraint of the current run, if any. */
export function currentTrial(state: GameState): TrialDef | null {
  return state.trial === null ? null : TRIALS[state.trial];
}

/** The Ash that works in this run: all of it, or a share during a trial. */
export function activeAsh(state: GameState): number {
  return state.legacy.ash * ashShare(state);
}

/** The share at which Ash works: all of it, except during a trial. */
export function ashShare(state: GameState): number {
  return state.trial === null ? 1 : TRIAL_ASH_SHARE;
}

function rewards(state: GameState): TrialReward[] {
  return state.legacy.trials.map((id) => TRIALS[id].reward);
}

/** Won trials: multiplier on what a plantation produces of a resource. */
export function plantRewardFactor(state: GameState, plant: PlantId, resource: ResourceId): number {
  return rewards(state).reduce(
    (product, r) =>
      r.kind === 'plant' && r.plant === plant && r.resource === resource
        ? product * r.factor
        : product,
    1,
  );
}

/** Won trials: multiplier on everything a species produces. */
export function speciesRewardFactor(state: GameState, species: SpeciesId): number {
  return rewards(state).reduce(
    (product, r) => (r.kind === 'species' && r.species === species ? product * r.factor : product),
    1,
  );
}

/** Won trials: multiplier on bark beetle damage, or on overgrazing. */
export function rewardFactor(state: GameState, kind: 'beetles' | 'overgrazing'): number {
  return rewards(state).reduce((product, r) => (r.kind === kind ? product * r.factor : product), 1);
}

/**
 * Checks what a newly reached era brings: the trial is won at its goal era, and
 * the early spirit gives Bioluminescence from Era III.
 */
export function afterProgress(state: GameState): GameState {
  let next = state;
  const era = getEra(next);
  if (
    next.legacy.perks.earlySpirit > 0 &&
    era >= EARLY_SPIRIT_ERA &&
    !next.discoveries.includes(EARLY_SPIRIT_DISCOVERY)
  ) {
    next = { ...next, discoveries: [...next.discoveries, EARLY_SPIRIT_DISCOVERY] };
  }
  const trial = next.trial;
  if (trial !== null && era >= TRIAL_GOAL_ERA && !next.legacy.trials.includes(trial)) {
    const id = next.eventCount + 1;
    next = {
      ...next,
      legacy: {
        ...next.legacy,
        trials: [...next.legacy.trials, trial],
        dormantSeeds: next.legacy.dormantSeeds + TRIAL_DORMANT_SEEDS,
      },
      eventCount: id,
      events: [...next.events, { id, day: Math.floor(next.days), kind: 'trialWon', trial }],
    };
  }
  return next;
}
