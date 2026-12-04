import { describe, expect, it } from 'vitest';
import { PLANTS } from '../data/plants';
import { RITUALS, RITUAL_COST_GROWTH } from '../data/spirit';
import { DAYS_PER_YEAR, SECONDS_PER_DAY } from '../data/time';
import { deserialize, serialize } from './save';
import { castRitual, getRitualCost, passRitualDay, ritualGrowth } from './spirit';
import type { GameState } from './state';
import { makeState } from './testing';
import { advance } from './tick';

const awake = (glow: number, days = 0) =>
  makeState({ discoveries: ['bioluminescence'], resources: { glow }, days });

describe('rituals', () => {
  it('need Bioluminescence', () => {
    const state = makeState({ resources: { glow: 1000 } });
    expect(castRitual(state, 'rainCall')).toBe(state);
  });

  it('cost their base price, then more each time in the same year', () => {
    const base = RITUALS.rainCall.cost.glow ?? 0;
    const once = castRitual(awake(1000), 'rainCall');
    expect(once.resources.glow).toBeCloseTo(1000 - base);
    expect(getRitualCost(once, 'rainCall').glow).toBeCloseTo(base * RITUAL_COST_GROWTH);
    // Other rituals keep their own price.
    expect(getRitualCost(once, 'seedBlessing').glow).toBe(RITUALS.seedBlessing.cost.glow);
  });

  it('go back to their base price the next year', () => {
    const once = castRitual(awake(1000), 'rainCall');
    const nextYear = { ...once, days: DAYS_PER_YEAR };
    expect(getRitualCost(nextYear, 'rainCall').glow).toBe(RITUALS.rainCall.cost.glow);
    const again = castRitual(nextYear, 'rainCall');
    expect(again.rituals.uses.rainCall).toBe(1);
  });

  it('cannot be cast without enough Glow', () => {
    const state = awake(10);
    expect(castRitual(state, 'seedBlessing')).toBe(state);
  });

  it('the rain call brings rain for its whole duration', () => {
    const cast = castRitual(awake(1000), 'rainCall');
    expect(cast.weather.kind).toBe('rain');
    expect(cast.weather.daysLeft).toBe(RITUALS.rainCall.days);
    const later = advance(cast, (RITUALS.rainCall.days - 1) * SECONDS_PER_DAY);
    expect(later.weather.kind).toBe('rain');
  });

  it('last longer when cast again while running', () => {
    const twice = castRitual(castRitual(awake(1000), 'seedBlessing'), 'seedBlessing');
    expect(twice.rituals.active.seedBlessing).toBe(2 * RITUALS.seedBlessing.days);
  });

  it('wear off one day at a time', () => {
    const cast = castRitual(awake(1000), 'seedBlessing');
    expect(passRitualDay(cast.rituals).active.seedBlessing).toBe(RITUALS.seedBlessing.days - 1);
    const day = advance(cast, SECONDS_PER_DAY);
    expect(day.rituals.active.seedBlessing).toBe(RITUALS.seedBlessing.days - 1);
  });

  it('the seed blessing makes seedlings grow faster', () => {
    const growth = RITUALS.seedBlessing.growth;
    const state: GameState = {
      ...awake(1000),
      seedlings: [{ plant: 'oak', daysLeft: PLANTS.oak.growthDays }],
    };
    expect(ritualGrowth(state)).toBe(1);
    const blessed = castRitual(state, 'seedBlessing');
    expect(ritualGrowth(blessed)).toBe(growth);
    const plain = advance(state, 10 * SECONDS_PER_DAY);
    const fast = advance(blessed, 10 * SECONDS_PER_DAY);
    const grown = (s: GameState) => PLANTS.oak.growthDays - (s.seedlings[0]?.daysLeft ?? 0);
    expect(grown(fast)).toBeCloseTo(grown(plain) * growth);
  });

  it('are kept in the save', () => {
    const cast = castRitual(awake(1000), 'seedBlessing');
    const loaded = deserialize(serialize(cast, 0)).state;
    expect(loaded.rituals).toEqual(cast.rituals);
  });

  it('start from nothing in a save without rituals', () => {
    const cast = castRitual(awake(1000), 'seedBlessing');
    const older: Record<string, unknown> = { ...cast };
    delete older.rituals;
    const loaded = deserialize(JSON.stringify({ version: 1, savedAt: 0, state: older })).state;
    expect(loaded.rituals.active.seedBlessing).toBe(0);
  });
});
