import { PERKS, type PerkId } from '../src/data/prestige';
import { buyPerk } from '../src/engine/prestige';
import { nextRandom } from '../src/engine/rng';
import type { GameState } from '../src/engine/state';

/** The seed bank variants measured by sim/perks.ts. */

/** One second run: an advantage bought this many times, or none. */
export interface Variant {
  readonly perk: PerkId | null;
  readonly levels: number;
}

/** Controlled fires only open the trials: they change nothing in a run. */
export const VARIANTS: readonly Variant[] = [
  { perk: null, levels: 0 },
  { perk: 'fertileSoil', levels: 1 },
  { perk: 'deepRoots', levels: 1 },
  { perk: 'deepRoots', levels: 5 },
  { perk: 'wingedSeeds', levels: 1 },
  { perk: 'soilBank', levels: 1 },
  { perk: 'lichenMemory', levels: 1 },
  { perk: 'pyrophyticPines', levels: 1 },
  { perk: 'ancestralSong', levels: 1 },
  { perk: 'earlySpirit', levels: 1 },
];

/** Dormant seeds spent on the variant. */
export const variantCost = ({ perk, levels }: Variant): number =>
  perk === null ? 0 : PERKS[perk].cost * levels;

/**
 * A forest with exactly this advantage bought (and no seed left). Bought before the
 * Fire, as by a player who already owns it: the soil bank and pyrophytic pines act
 * at the Fire, not after it.
 */
export function withVariant(forest: GameState, variant: Variant): GameState {
  let state: GameState = {
    ...forest,
    legacy: { ...forest.legacy, dormantSeeds: variantCost(variant) },
  };
  for (let i = 0; i < variant.levels && variant.perk !== null; i++) {
    state = buyPerk(state, variant.perk);
  }
  return state;
}

/** The same forest with its RNG moved on by a few draws: another, equally likely future. */
export function afterDraws(state: GameState, draws: number): GameState {
  let rng = state.rng;
  for (let i = 0; i < draws; i++) {
    rng = nextRandom(rng)[1];
  }
  return draws === 0 ? state : { ...state, rng };
}

/** One second run of sim/perks.ts. */
export interface Replay {
  readonly seed: number;
  readonly variant: Variant;
  /** Draws the RNG moved on by right after the Fire (0: the run as it comes). */
  readonly shift: number;
  /** Seconds to Pyrophytia, or undefined if the cap came first. */
  readonly pyrophytia: number | undefined;
  readonly eras: Partial<Record<number, number>>;
  readonly violations: number;
}

export interface VariantSummary {
  readonly variant: Variant;
  readonly cost: number;
  /** Mean seconds to Pyrophytia over the replays, by seed. */
  readonly bySeed: Readonly<Record<number, number>>;
  /** Hours saved on each seed against no advantage, the replays averaged on both sides. */
  readonly saved: readonly number[];
  readonly meanSaved: number;
  /** Standard error of the mean hours saved, across seeds. */
  readonly error: number;
  /** Seeds on which the advantage is faster on average. */
  readonly faster: number;
  /** Mean seconds to each era, over seeds and replays. */
  readonly eras: Readonly<Record<number, number>>;
}

export const variantName = ({ perk, levels }: Variant): string =>
  perk === null ? 'none' : levels > 1 ? `${perk} ×${levels}` : perk;

const mean = (values: readonly number[]): number =>
  values.length === 0 ? Number.NaN : values.reduce((sum, v) => sum + v, 0) / values.length;

function replaysOf(replays: readonly Replay[], variant: Variant, seed: number): Replay[] {
  const name = variantName(variant);
  return replays.filter((r) => r.seed === seed && variantName(r.variant) === name);
}

/**
 * What each advantage is worth, from replays of the second run: on each seed, the mean
 * time to Pyrophytia of its replays against the mean of the reference's replays (no
 * advantage). Averaging the reference matters most: every advantage is compared with it.
 */
export function summarise(replays: readonly Replay[], seeds: readonly number[]): VariantSummary[] {
  const pyrophytia = (variant: Variant, seed: number): number =>
    mean(replaysOf(replays, variant, seed).map((r) => r.pyrophytia ?? Number.NaN));
  const reference = VARIANTS[0] as Variant;
  return VARIANTS.filter((variant) =>
    replays.some((r) => variantName(r.variant) === variantName(variant)),
  ).map((variant) => {
    const saved = seeds.map(
      (seed) => (pyrophytia(reference, seed) - pyrophytia(variant, seed)) / 3600,
    );
    const meanSaved = mean(saved);
    const variance =
      saved.reduce((sum, s) => sum + (s - meanSaved) ** 2, 0) / Math.max(1, saved.length - 1);
    const eraMean = (era: number): number =>
      mean(
        seeds.map((seed) =>
          mean(replaysOf(replays, variant, seed).map((r) => r.eras[era] ?? Number.NaN)),
        ),
      );
    return {
      variant,
      cost: variantCost(variant),
      bySeed: Object.fromEntries(seeds.map((seed) => [seed, pyrophytia(variant, seed)])),
      saved,
      meanSaved,
      error: saved.length > 1 ? Math.sqrt(variance / saved.length) : Number.NaN,
      faster: saved.filter((s) => s > 0).length,
      eras: { 5: eraMean(5), 6: eraMean(6) },
    };
  });
}

/**
 * How far one run strays from the mean of its seed's replays, in hours (standard
 * deviation pooled over the seeds); NaN without at least two replays of a seed.
 */
export function replaySpread(
  replays: readonly Replay[],
  variant: Variant,
  seeds: readonly number[],
): number {
  let squares = 0;
  let freedom = 0;
  for (const seed of seeds) {
    const hours = replaysOf(replays, variant, seed).map((r) => (r.pyrophytia ?? Number.NaN) / 3600);
    const m = mean(hours);
    squares += hours.reduce((sum, h) => sum + (h - m) ** 2, 0);
    freedom += Math.max(0, hours.length - 1);
  }
  return freedom > 0 ? Math.sqrt(squares / freedom) : Number.NaN;
}
