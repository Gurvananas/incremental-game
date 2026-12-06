import { PERKS, type PerkId } from '../src/data/prestige';
import { buyPerk } from '../src/engine/prestige';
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
