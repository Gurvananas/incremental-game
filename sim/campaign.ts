import { PERK_IDS, type PerkId } from '../src/data/prestige';
import { burn, canBurn, getFireGains } from '../src/engine/prestige';
import { createInitialState, type GameState } from '../src/engine/state';
import { createBurnDecision, type BurnDecision, type BurnRuleId } from './burn';
import { runSimulation, type Milestones } from './simulate';
import { buyPerks } from './strategy';

export interface CampaignOptions {
  readonly seed: number;
  /** How many runs to play, each ended by a Fire. */
  readonly runs: number;
  /** When to burn: a named rule, or a fresh decision for each run. */
  readonly rule: BurnRuleId | (() => BurnDecision);
  /** A run that has not burned by then burns anyway (if it can). */
  readonly maxSeconds: number;
}

/** What one run of a campaign did, from its first second to its Fire. */
export interface RunReport {
  /** 1 for the first run. */
  readonly index: number;
  /** Real seconds played in this run. */
  readonly seconds: number;
  /** Whether the run ended with a Fire (false: it never reached Era IV). */
  readonly burned: boolean;
  /** Whether the rule decided the Fire (false: the time cap forced it). */
  readonly ruleBurned: boolean;
  readonly milestones: Milestones;
  /** Gains of the Fire that ended this run (or that it would have given). */
  readonly ash: number;
  readonly dormantSeeds: number;
  readonly biomass: number;
  readonly species: number;
  /** Ash kept after this run's Fire, every Fire so far included. */
  readonly totalAsh: number;
  /** Seed bank levels bought right after this run's Fire. */
  readonly perksBought: Partial<Record<PerkId, number>>;
  /** Dormant seeds left unspent after those purchases. */
  readonly unspentSeeds: number;
  readonly violations: readonly string[];
}

export interface CampaignReport {
  readonly runs: readonly RunReport[];
  /** The state at the start of the run that would come next. */
  readonly next: GameState;
}

function boughtBetween(before: GameState, after: GameState): Partial<Record<PerkId, number>> {
  const bought: Partial<Record<PerkId, number>> = {};
  for (const id of PERK_IDS) {
    const levels = after.legacy.perks[id] - before.legacy.perks[id];
    if (levels > 0) {
      bought[id] = levels;
    }
  }
  return bought;
}

/**
 * Plays several runs in a row: each one until the burn rule (or the time cap)
 * lets the forest burn, then spends the dormant seeds and starts the next one.
 * Stops early if a run cannot burn by the cap.
 */
export function runCampaign({ seed, runs, rule, maxSeconds }: CampaignOptions): CampaignReport {
  const reports: RunReport[] = [];
  let state = createInitialState(seed);
  for (let index = 1; index <= runs; index++) {
    const decide = typeof rule === 'function' ? rule() : createBurnDecision(rule);
    let ruleBurned = false;
    const run = runSimulation({
      seed,
      initial: state,
      seconds: maxSeconds,
      stopWhen: (current, second) => (ruleBurned = decide(current, second)),
    });
    const gains = getFireGains(run.final);
    const burned = canBurn(run.final);
    const reborn = burned ? burn(run.final) : run.final;
    const next = burned ? buyPerks(reborn) : reborn;
    reports.push({
      index,
      seconds: run.seconds,
      burned,
      ruleBurned,
      milestones: run.milestones,
      ash: gains.ash,
      dormantSeeds: gains.dormantSeeds,
      biomass: gains.biomass,
      species: gains.species,
      totalAsh: next.legacy.ash,
      perksBought: boughtBetween(reborn, next),
      unspentSeeds: next.legacy.dormantSeeds,
      violations: run.violations,
    });
    state = next;
    if (!burned) {
      break;
    }
  }
  return { runs: reports, next: state };
}
