import { describe, expect, it } from 'vitest';
import { PLANTS } from '../data/plants';
import { RITUALS, RITUAL_COST_GROWTH } from '../data/spirit';
import { DAYS_PER_SEASON, DAYS_PER_YEAR, SECONDS_PER_DAY } from '../data/time';
import { deserialize, serialize } from './save';
import { castRitual } from './rituals';
import { getRitualCost, passRitualDay, ritualAgeing, ritualGrowth } from './spirit';
import { getDate } from './calendar';
import { getRates } from './production';
import { AMBER_MATURING_PER_DAY } from '../data/memory';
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

describe('the sacred grove and the Memory', () => {
  const remembering = (resources: Partial<Record<'glow' | 'rings' | 'resin' | 'amber', number>>) =>
    makeState({ discoveries: ['bioluminescence', 'memory'], resources });

  it('the elders’ vigil needs a sacred grove', () => {
    const state = remembering({ glow: 1000 });
    expect(castRitual(state, 'eldersVigil')).toBe(state);
    const grove = { ...state, plants: { ...state.plants, sacredGrove: 1 } };
    expect(castRitual(grove, 'eldersVigil').rituals.active.eldersVigil).toBe(
      RITUALS.eldersVigil.days,
    );
  });

  it('the elders’ vigil makes oaks grow old faster', () => {
    const state = { ...remembering({}), plants: { ...remembering({}).plants, sacredGrove: 1 } };
    expect(ritualAgeing(state, 'oak')).toBe(1);
    const watched = {
      ...state,
      rituals: { ...state.rituals, active: { ...state.rituals.active, eldersVigil: 5 } },
    };
    expect(ritualAgeing(watched, 'oak')).toBe(RITUALS.eldersVigil.ageing.oak);
    expect(ritualAgeing(watched, 'birch')).toBe(1);
  });

  it('Memory prices keep growing from one year to the next', () => {
    const once = castRitual(remembering({ rings: 1000 }), 'longSummer');
    const nextYear = { ...once, days: once.days + DAYS_PER_YEAR };
    expect(getRitualCost(nextYear, 'longSummer').rings).toBeCloseTo(
      (RITUALS.longSummer.cost.rings ?? 0) * RITUAL_COST_GROWTH,
    );
  });

  it('a dreamed season makes a season go by at once', () => {
    const state = remembering({ rings: 1000 });
    const dreamed = castRitual(state, 'dreamedSeason');
    expect(dreamed.days).toBeCloseTo(state.days + RITUALS.dreamedSeason.skipDays);
    expect(dreamed.resources.rings).toBeLessThan(1000);
  });

  it('a long summer steps the calendar back when autumn would begin', () => {
    const extra = RITUALS.longSummer.longerSummer;
    // Late summer of the first year.
    const state = { ...remembering({ rings: 1000 }), days: 2 * DAYS_PER_SEASON - 5 };
    const cast = castRitual(state, 'longSummer');
    expect(cast.rituals.pendingSummer).toBe(extra);
    const autumnDay = advance(cast, 10 * SECONDS_PER_DAY);
    expect(getDate(autumnDay).season).toBe('summer');
    expect(autumnDay.calendarShift).toBe(extra);
    expect(autumnDay.rituals.pendingSummer).toBe(0);
    const later = advance(autumnDay, extra * SECONDS_PER_DAY);
    expect(getDate(later).season).toBe('autumn');
  });

  it('a long summer survives a save', () => {
    const cast = castRitual({ ...remembering({ rings: 1000 }), days: 150 }, 'longSummer');
    const shifted = advance(cast, 60 * SECONDS_PER_DAY);
    const loaded = deserialize(serialize(shifted, 0)).state;
    expect(loaded.calendarShift).toBe(shifted.calendarShift);
    expect(getDate(loaded)).toEqual(getDate(shifted));
  });

  it('resin matures into amber once the forest remembers', () => {
    const before = makeState({ resources: { resin: 100 } });
    expect(getRates(before).amber).toBe(0);
    const state = remembering({ resin: 100 });
    const amber = (100 * AMBER_MATURING_PER_DAY) / SECONDS_PER_DAY;
    expect(getRates(state).amber).toBeCloseTo(amber);
    expect(getRates(state).resin).toBeCloseTo(getRates(before).resin - amber);
  });
});
