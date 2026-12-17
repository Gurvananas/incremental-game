import { describe, expect, it } from 'vitest';
import { WINDFALLS, WINDFALL_CHANCE_PER_DAY, WINDFALL_DAYS } from '../data/windfalls';
import { getCaps } from './production';
import { nextRandom } from './rng';
import type { GameState } from './state';
import { makeState } from './testing';
import { advance } from './tick';
import { summonWindfall } from './debug';
import { availableWindfalls, catchWindfall, passWindfallDay, windfallReward } from './windfalls';
import { SECONDS_PER_DAY } from '../data/time';

/** A random stream whose next draw makes a rare event appear. */
function luckyStream(): number {
  for (let seed = 1; ; seed++) {
    if (nextRandom(seed)[0] < WINDFALL_CHANCE_PER_DAY) {
      return seed;
    }
  }
}

const withSeeds = (): GameState => makeState({ resources: { seeds: 10 } });

describe('availableWindfalls', () => {
  it('waits for the resource each one gives', () => {
    expect(availableWindfalls(makeState())).toEqual([]);
    expect(availableWindfalls(withSeeds())).toEqual(['windSeed']);
    expect(availableWindfalls(makeState({ resources: { spores: 1, glow: 1 } }))).toEqual([
      'rareMushroom',
      'whiteStag',
    ]);
  });

  it('skips those whose storage is full: they would give nothing', () => {
    const state = makeState({ resources: { spores: 1, glow: 1 } });
    const full = { ...state, resources: { ...state.resources, spores: getCaps(state).spores } };
    expect(availableWindfalls(full)).toEqual(['whiteStag']);
  });
});

describe('passWindfallDay', () => {
  it('draws nothing before any resource it gives has appeared', () => {
    const state = { ...makeState(), windfallRng: luckyStream() };
    expect(passWindfallDay(state, 10)).toBe(state);
  });

  it('draws nothing while every storage it could fill is full', () => {
    const seeds = withSeeds();
    const full = {
      ...seeds,
      resources: { ...seeds.resources, seeds: getCaps(seeds).seeds },
      windfallRng: luckyStream(),
    };
    expect(passWindfallDay(full, 10)).toBe(full);
  });

  it('brings one out on a lucky day, for a while', () => {
    const state = { ...withSeeds(), windfallRng: luckyStream() };
    const next = passWindfallDay(state, 10);
    expect(next.windfall).toEqual({ id: 1, kind: 'windSeed', until: 10 + WINDFALL_DAYS });
    expect(next.windfallCount).toBe(1);
    expect(next.windfallRng).not.toBe(state.windfallRng);
  });

  it('keeps only one at a time, then lets it go when its time is up', () => {
    const waiting = {
      ...withSeeds(),
      windfall: { id: 1, kind: 'windSeed', until: 25 },
      windfallCount: 1,
      windfallRng: luckyStream(),
    } as const;
    expect(passWindfallDay(waiting, 24)).toBe(waiting);
    expect(passWindfallDay(waiting, 25).windfall).toBeNull();
  });

  it('comes about once every 1 / chance days', () => {
    let state: GameState = withSeeds();
    const days = 60_000;
    for (let day = 1; day <= days; day++) {
      state = passWindfallDay(state, day);
    }
    const expected = days / (1 / WINDFALL_CHANCE_PER_DAY + WINDFALL_DAYS);
    expect(state.windfallCount).toBeGreaterThan(expected * 0.75);
    expect(state.windfallCount).toBeLessThan(expected * 1.25);
  });
});

describe('the rest of the forest', () => {
  it('does not depend on the rare events drawn', () => {
    const base = makeState({ resources: { seeds: 10, spores: 10 }, plants: { grass: 5 } });
    const a = advance({ ...base, windfallRng: 1 }, 2000 * SECONDS_PER_DAY, 10);
    const b = advance({ ...base, windfallRng: luckyStream() }, 2000 * SECONDS_PER_DAY, 10);
    expect(a.windfallRng).not.toBe(b.windfallRng);
    const rest = (s: GameState) => ({ ...s, windfall: null, windfallCount: 0, windfallRng: 0 });
    expect(rest(a)).toEqual(rest(b));
  });
});

describe('windfallReward', () => {
  it('gives a share of the storage, within what is left of it', () => {
    const state = withSeeds();
    const cap = getCaps(state).seeds;
    expect(windfallReward(state, 'windSeed')).toBeCloseTo(cap * WINDFALLS.windSeed.storageShare);
    const nearlyFull = makeState({ resources: { seeds: cap - 3 } });
    expect(windfallReward(nearlyFull, 'windSeed')).toBeCloseTo(3);
    expect(windfallReward(makeState({ resources: { seeds: cap } }), 'windSeed')).toBe(0);
  });
});

describe('catchWindfall', () => {
  const waiting: GameState = {
    ...makeState({ resources: { glow: 10 } }),
    windfall: { id: 4, kind: 'whiteStag', until: 30 },
    windfallCount: 4,
  };

  it('adds its reward and clears it', () => {
    const reward = windfallReward(waiting, 'whiteStag');
    const next = catchWindfall(waiting, 4);
    expect(next.windfall).toBeNull();
    expect(next.resources.glow).toBeCloseTo(10 + reward);
  });

  it('does nothing once it is gone, or for another one', () => {
    expect(catchWindfall(waiting, 3)).toBe(waiting);
    const gone = { ...waiting, windfall: null };
    expect(catchWindfall(gone, 4)).toBe(gone);
  });
});

describe('summonWindfall (debug)', () => {
  it('brings each kind in turn, for the usual time', () => {
    const first = summonWindfall(makeState({ days: 7.5 }));
    expect(first.windfall).toEqual({ id: 1, kind: 'windSeed', until: 7.5 + WINDFALL_DAYS });
    expect(summonWindfall(first).windfall?.kind).toBe('rareMushroom');
  });
});

describe('fertile storm', () => {
  const storm = WINDFALLS.fertileStorm;
  const chance = storm.weather?.chancePerDay ?? 0;
  /** A random stream whose next draw brings a fertile storm, but no random event. */
  const stormStream = (): number => {
    for (let seed = 1; ; seed++) {
      if (nextRandom(seed)[0] < chance) {
        return seed;
      }
    }
  };
  const stormy = (weather: 'thunderstorm' | 'rain' = 'thunderstorm'): GameState => ({
    ...makeState({ discoveries: ['symbiosis'], resources: { nitrogen: 10 }, weather }),
    windfallRng: stormStream(),
  });

  it('comes only on thunderstorm days, once Nitrogen has appeared, in a place of its own', () => {
    expect(storm.weather?.kind).toBe('thunderstorm');
    const next = passWindfallDay(stormy(), 10);
    expect(next.weatherWindfall).toEqual({
      id: 1,
      kind: 'fertileStorm',
      until: 10 + WINDFALL_DAYS,
    });
    expect(next.windfall).toBeNull();
    expect(passWindfallDay(stormy('rain'), 10).weatherWindfall).toBeNull();
    const early = { ...stormy(), discoveries: [] };
    expect(passWindfallDay(early, 10).weatherWindfall).toBeNull();
    expect(availableWindfalls(stormy())).not.toContain('fertileStorm');
  });

  it('neither waits for a random event nor keeps one away', () => {
    const waiting = {
      ...stormy(),
      windfall: { id: 1, kind: 'windSeed', until: 25 },
      windfallCount: 1,
    } as const;
    const next = passWindfallDay(waiting, 10);
    expect(next.windfall).toEqual(waiting.windfall);
    expect(next.weatherWindfall?.id).toBe(2);
    const caught = catchWindfall(next, 2);
    expect(caught.weatherWindfall).toBeNull();
    expect(caught.windfall).toEqual(waiting.windfall);
  });

  it('gives 30% of Nitrogen storage when caught', () => {
    const next = passWindfallDay(stormy(), 10);
    const cap = getCaps(next).nitrogen;
    expect(storm.storageShare).toBe(0.3);
    expect(catchWindfall(next, 1).resources.nitrogen).toBeCloseTo(10 + cap * 0.3);
  });

  it('missed, lets a quarter of it reach the soil on its own', () => {
    const next = passWindfallDay(stormy(), 10);
    const reward = windfallReward(next, 'fertileStorm');
    expect(storm.missedShare).toBe(0.25);
    const gone = passWindfallDay(next, 10 + WINDFALL_DAYS);
    expect(gone.weatherWindfall).toBeNull();
    expect(gone.resources.nitrogen).toBeCloseTo(10 + reward * 0.25);
  });

  it('missed random events still give nothing', () => {
    const waiting = { ...withSeeds(), windfall: { id: 1, kind: 'windSeed', until: 25 } } as const;
    expect(passWindfallDay(waiting, 25).resources).toEqual(waiting.resources);
  });

  it('comes about once every three thunderstorm days', () => {
    let state: GameState = stormy();
    let storms = 0;
    const days = 3000;
    for (let day = 1; day <= days; day++) {
      state = passWindfallDay({ ...state, weatherWindfall: null }, day);
      storms += state.weatherWindfall === null ? 0 : 1;
    }
    expect(storms / days).toBeGreaterThan(chance * 0.9);
    expect(storms / days).toBeLessThan(chance * 1.1);
  });
});
