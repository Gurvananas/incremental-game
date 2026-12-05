import { describe, expect, it } from 'vitest';
import { LAND_SURFACE } from '../data/forest';
import { BIOMES, BIOME_COST, BIOME_COST_GROWTH } from '../data/territory';
import { getCanopy, getSurface } from './forest';
import { getNiches } from './habitat';
import { deserialize, serialize } from './save';
import { colonize, getBiomeCost } from './territory';
import { makeState } from './testing';

const ready = () =>
  makeState({
    discoveries: ['migration', 'memory', 'swarming'],
    resources: { minerals: 2000, seeds: 100000 },
    plants: { oak: 10 },
  });

describe('the Territory', () => {
  it('needs Swarming', () => {
    const state = makeState({ resources: { minerals: 1000, seeds: 100000 } });
    expect(colonize(state, 'river')).toBe(state);
  });

  it('a biome adds surface, so the same crowns cover less of it', () => {
    const state = ready();
    const river = colonize(state, 'river');
    expect(getSurface(river)).toBe(LAND_SURFACE + BIOMES.river.surface);
    expect(getCanopy(river)).toBeLessThan(getCanopy(state));
  });

  it('a biome brings niches for its own species', () => {
    const marsh = colonize(ready(), 'marsh');
    expect(getNiches(marsh).reedbed).toBe(BIOMES.marsh.niches.reedbed);
    expect(getNiches(marsh).riverbank).toBe(0);
  });

  it('each biome costs more than the last, and is colonised once', () => {
    const state = ready();
    const river = colonize(state, 'river');
    expect(river.resources.minerals).toBe(2000 - (BIOME_COST.minerals ?? 0));
    expect(getBiomeCost(river).minerals).toBeCloseTo(
      (BIOME_COST.minerals ?? 0) * BIOME_COST_GROWTH,
    );
    expect(colonize(river, 'river')).toBe(river);
  });

  it('is kept in the save', () => {
    const both = colonize(colonize(ready(), 'mountain'), 'river');
    expect(deserialize(serialize(both, 0)).state.biomes).toEqual(['mountain', 'river']);
  });
});
