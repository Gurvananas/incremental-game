import type { DiscoveryId } from '../src/data/discoveries';
import type { Era } from '../src/data/eras';
import { PLANT_IDS } from '../src/data/plants';
import { RESOURCE_IDS } from '../src/data/resources';
import { SPECIES_IDS, type SpeciesId } from '../src/data/species';
import { getDate, type CalendarDate } from '../src/engine/calendar';
import { getCaps } from '../src/engine/production';
import { createInitialState, type GameState } from '../src/engine/state';
import { advance } from '../src/engine/tick';
import { getEra, ownedCount } from '../src/engine/unlocks';
import { catchWindfall, waitingWindfalls } from '../src/engine/windfalls';
import { ACTIVE_PLAYER, botTurn, type BotProfile } from './strategy';

/** Seconds between two decisions of the simulated player after the first hour. */
const LATE_DECISION_EVERY = 5;

export interface SimulationOptions {
  readonly seed: number;
  /** Start from this state instead of bare ground (e.g. right after a Fire). */
  readonly initial?: GameState;
  /** Real seconds to play. */
  readonly seconds: number;
  readonly profile?: BotProfile;
  /** Ends the run early when it returns true (e.g. the player decides to burn). */
  readonly stopWhen?: (state: GameState, second: number) => boolean;
}

/** Real seconds from the start of the run at which something first happened. */
export interface Milestones {
  readonly firstPlant?: number;
  readonly discoveries: Partial<Record<DiscoveryId, number>>;
  readonly eras: Partial<Record<Era, number>>;
  /** First second at which each species had at least one individual. */
  readonly species: Partial<Record<SpeciesId, number>>;
  /** Longest stretch, in real seconds, without buying anything. */
  readonly longestWait: number;
  /** When that longest stretch started. */
  readonly longestWaitFrom: number;
}

export interface Sample {
  readonly second: number;
  readonly date: CalendarDate;
  readonly state: GameState;
}

export interface SimulationReport {
  readonly final: GameState;
  /** Real seconds actually played: fewer than asked when the run was stopped. */
  readonly seconds: number;
  readonly milestones: Milestones;
  /** One sample at the start of each season. */
  readonly samples: readonly Sample[];
  /** Broken invariants: a non-empty list fails the run. */
  readonly violations: readonly string[];
  /** Rare events the player caught (only an attentive profile catches them). */
  readonly windfallsCaught: number;
}

function checkInvariants(state: GameState, second: number, violations: string[]): void {
  const caps = getCaps(state);
  for (const id of RESOURCE_IDS) {
    const amount = state.resources[id];
    if (!Number.isFinite(amount) || amount < -1e-9 || amount > caps[id] + 1e-9) {
      violations.push(`t=${second}s: ${id} = ${amount} (cap ${caps[id]})`);
    }
  }
  for (const id of PLANT_IDS) {
    if (!Number.isInteger(state.plants[id]) || state.plants[id] < 0) {
      violations.push(`t=${second}s: ${id} count = ${state.plants[id]}`);
    }
  }
}

/**
 * Plays the game without any UI: each real second the bot decides, then the
 * engine advances one second with the real fixed step. Measures when the
 * milestones happen, to check pacing against docs/design.md.
 */
export function runSimulation({
  seed,
  initial,
  seconds,
  profile = ACTIVE_PLAYER,
  stopWhen,
}: SimulationOptions): SimulationReport {
  let state = initial ?? createInitialState(seed);
  let firstPlant: number | undefined;
  const discoveries: Partial<Record<DiscoveryId, number>> = {};
  const eras: Partial<Record<Era, number>> = { 1: 0 };
  const species: Partial<Record<SpeciesId, number>> = {};
  let lastPurchase = 0;
  let longestWait = 0;
  let longestWaitFrom = 0;
  const samples: Sample[] = [{ second: 0, date: getDate(state), state }];
  // A run that starts with discoveries already made (lichen memory) counts them at 0.
  for (const id of state.discoveries) {
    discoveries[id] = 0;
  }
  eras[getEra(state)] ??= 0;
  const violations: string[] = [];
  let lastSeason = getDate(state).season;

  let played = 0;
  let windfallsCaught = 0;
  for (let second = 0; second < seconds; second++) {
    if (stopWhen?.(state, second) === true) {
      break;
    }
    // After the first hour the player checks in every few seconds, not every second.
    const decides = second < 3600 || second % LATE_DECISION_EVERY === 0;
    const turn = decides ? botTurn(state, second, profile) : { state, bought: false };
    state = turn.state;
    // Watching the journal costs nothing: an attentive player catches each one at once.
    if (profile.catchesWindfalls) {
      for (const waiting of waitingWindfalls(state)) {
        state = catchWindfall(state, waiting.id);
        windfallsCaught += 1;
      }
    }
    if (turn.bought) {
      if (second - lastPurchase > longestWait) {
        longestWait = second - lastPurchase;
        longestWaitFrom = lastPurchase;
      }
      lastPurchase = second;
    }
    for (const id of SPECIES_IDS) {
      if (state.animals[id] >= 1) {
        species[id] ??= second;
      }
    }
    if (firstPlant === undefined && PLANT_IDS.some((id) => ownedCount(state, id) > 0)) {
      firstPlant = second;
    }
    for (const id of state.discoveries) {
      discoveries[id] ??= second;
    }
    eras[getEra(state)] ??= second;

    state = advance(state, 1);
    checkInvariants(state, second + 1, violations);
    const date = getDate(state);
    if (date.season !== lastSeason) {
      samples.push({ second: second + 1, date, state });
      lastSeason = date.season;
    }
    played = second + 1;
  }

  const rest = { discoveries, eras, species, longestWait, longestWaitFrom };
  const milestones: Milestones = firstPlant === undefined ? rest : { firstPlant, ...rest };
  return { final: state, seconds: played, milestones, samples, violations, windfallsCaught };
}
