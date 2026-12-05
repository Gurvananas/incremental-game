import { RESOURCE_IDS, type Amounts } from '../data/resources';
import { BIOME_COST, BIOME_COST_GROWTH, TERRITORY_REQUIRES, type BiomeId } from '../data/territory';
import { canAfford, pay } from './costs';
import type { GameState } from './state';
import { hasDiscovery } from './unlocks';

/** The Territory: neighbouring lands colonised for more surface and new species. */

export function isTerritoryUnlocked(state: GameState): boolean {
  return hasDiscovery(state, TERRITORY_REQUIRES);
}

/** Price of the next biome: base × growth^(biomes already colonised). */
export function getBiomeCost(state: GameState): Amounts {
  const factor = BIOME_COST_GROWTH ** state.biomes.length;
  const cost: Amounts = {};
  for (const id of RESOURCE_IDS) {
    const base = BIOME_COST[id];
    if (base !== undefined) {
      cost[id] = base * factor;
    }
  }
  return cost;
}

export function colonize(state: GameState, id: BiomeId): GameState {
  const cost = getBiomeCost(state);
  if (!isTerritoryUnlocked(state) || state.biomes.includes(id) || !canAfford(state, cost)) {
    return state;
  }
  const paid = pay(state, cost);
  return { ...paid, biomes: [...paid.biomes, id] };
}
