import { describe, expect, it } from 'vitest';
import {
  CORRIDOR_COST,
  MIGRATION_DAYS,
  NEIGHBORS,
  NEST_BOXES_MAX,
  NITROGEN_GROWTH,
  SILT_MAX,
  SILT_STORAGE,
  TRUST_BONUS,
  TRUST_BONUS_FROM,
  TRUST_PER_EXCHANGE,
  TRUST_START,
  VILLAGE_CUTS_BELOW,
  VILLAGE_TRUST_LOSS_PER_YEAR,
} from '../data/exchanges';
import { PLANTS } from '../data/plants';
import { RESOURCES } from '../data/resources';
import { DAYS_PER_SEASON, DAYS_PER_YEAR, SECONDS_PER_DAY } from '../data/time';
import {
  buildCorridor,
  canReach,
  daysUntilMigration,
  exchange,
  migrationDaysLeft,
  giftAmount,
  isMigrationOpen,
  nitrogenGrowth,
} from './exchanges';
import { getNiches } from './habitat';
import { getCaps } from './production';
import { deserialize, serialize } from './save';
import type { GameState } from './state';
import { makeState } from './testing';
import { advance } from './tick';

const rich = { deadwood: 1000, insects: 1000, seeds: 10000, berries: 1000, humus: 1000 };
const met = (days = 0): GameState =>
  makeState({ discoveries: ['migration'], resources: rich, days });

describe('migrants and exchanges', () => {
  it('migrants pass in the first days of spring and autumn only', () => {
    expect(isMigrationOpen(met(0))).toBe(true);
    expect(isMigrationOpen(met(MIGRATION_DAYS))).toBe(false);
    expect(isMigrationOpen(met(DAYS_PER_SEASON))).toBe(false);
    expect(isMigrationOpen(met(2 * DAYS_PER_SEASON + 3))).toBe(true);
  });

  it('tell when the migrants come back and how long they stay', () => {
    expect(migrationDaysLeft(met(0))).toBe(MIGRATION_DAYS);
    expect(daysUntilMigration(met(0))).toBe(0);
    // Day 11 of spring: autumn begins 190 days later.
    expect(daysUntilMigration(met(MIGRATION_DAYS))).toBe(2 * DAYS_PER_SEASON - MIGRATION_DAYS);
    expect(migrationDaysLeft(met(MIGRATION_DAYS))).toBe(0);
  });

  it('need Migration', () => {
    const state = makeState({ resources: rich });
    expect(exchange(state, 'river')).toBe(state);
  });

  it('cannot happen once the migrants have left', () => {
    const state = met(DAYS_PER_SEASON + 20);
    expect(exchange(state, 'mountain')).toBe(state);
  });

  it('pay what the neighbour wants and raise its trust', () => {
    const traded = exchange(met(), 'mountain');
    expect(traded.resources.seeds).toBe(rich.seeds - (NEIGHBORS.mountain.wants.seeds ?? 0));
    expect(traded.resources.minerals).toBe(NEIGHBORS.mountain.amount);
    expect(traded.exchanges.trust.mountain).toBe(TRUST_START + TRUST_PER_EXCHANGE);
  });

  it('give more once the neighbour trusts the forest', () => {
    const state = met();
    const trusted = {
      ...state,
      exchanges: {
        ...state.exchanges,
        trust: { ...state.exchanges.trust, marsh: TRUST_BONUS_FROM },
      },
    };
    expect(giftAmount(state, 'marsh')).toBe(NEIGHBORS.marsh.amount);
    expect(giftAmount(trusted, 'marsh')).toBe(NEIGHBORS.marsh.amount * (1 + TRUST_BONUS));
  });

  it('a corridor keeps a neighbour open all year', () => {
    const summer = met(DAYS_PER_SEASON + 20);
    expect(canReach(summer, 'river')).toBe(false);
    const built = buildCorridor(summer, 'river');
    expect(built.resources.seeds).toBe(rich.seeds - (CORRIDOR_COST.seeds ?? 0));
    expect(canReach(built, 'river')).toBe(true);
    expect(canReach(built, 'marsh')).toBe(false);
    expect(buildCorridor(built, 'river')).toBe(built);
  });

  it('river nitrogen makes tree seedlings grow faster for a while', () => {
    const traded = exchange(met(), 'river');
    expect(traded.exchanges.nitrogenDays).toBe(NEIGHBORS.river.amount);
    expect(nitrogenGrowth(traded)).toBe(NITROGEN_GROWTH);
    const withSeedling: GameState = {
      ...traded,
      seedlings: [{ plant: 'oak', daysLeft: PLANTS.oak.growthDays }],
    };
    const plain: GameState = { ...withSeedling, exchanges: met().exchanges };
    const grown = (s: GameState) => PLANTS.oak.growthDays - (s.seedlings[0]?.daysLeft ?? 0);
    const fast = advance(withSeedling, 5 * SECONDS_PER_DAY);
    expect(grown(fast)).toBeCloseTo(grown(advance(plain, 5 * SECONDS_PER_DAY)) * NITROGEN_GROWTH);
    expect(fast.exchanges.nitrogenDays).toBe(NEIGHBORS.river.amount - 5);
  });

  it('marsh silt adds Water and Humus storage, up to a limit', () => {
    const state = met();
    const base = getCaps(state).water;
    const once = exchange(state, 'marsh');
    expect(getCaps(once).water).toBeCloseTo(base * (1 + SILT_STORAGE));
    const lots = { ...state, exchanges: { ...state.exchanges, silt: SILT_MAX + 10 } };
    expect(getCaps(lots).humus).toBeCloseTo(
      RESOURCES.humus.baseCap * (1 + SILT_STORAGE * SILT_MAX),
    );
  });

  it('village nest boxes are cavities, up to a limit', () => {
    const state = met();
    expect(getNiches(exchange(state, 'village')).cavity).toBe(getNiches(state).cavity + 1);
    const lots = { ...state, exchanges: { ...state.exchanges, nestBoxes: NEST_BOXES_MAX + 50 } };
    expect(getNiches(lots).cavity).toBe(getNiches(state).cavity + NEST_BOXES_MAX);
  });

  it('the village forgets each year, and cuts trees each season when it no longer trusts the forest', () => {
    const state = makeState({ discoveries: ['migration'], plants: { birch: 10 }, days: 50 });
    const season = advance(state, DAYS_PER_SEASON * SECONDS_PER_DAY);
    expect(season.exchanges.trust.village).toBe(TRUST_START);
    const year = advance(season, DAYS_PER_YEAR * SECONDS_PER_DAY);
    expect(year.exchanges.trust.village).toBe(TRUST_START - VILLAGE_TRUST_LOSS_PER_YEAR);
    expect(year.events.some((e) => e.kind === 'villageCut')).toBe(false);
    const angry = {
      ...state,
      exchanges: {
        ...state.exchanges,
        trust: { ...state.exchanges.trust, village: VILLAGE_CUTS_BELOW - 1 },
      },
    };
    const cut = advance(angry, DAYS_PER_SEASON * SECONDS_PER_DAY);
    // One cut at the start of summer (lightning may take more birches meanwhile).
    expect(cut.events.filter((e) => e.kind === 'villageCut')).toHaveLength(1);
    expect(cut.plants.birch).toBeLessThan(10);
  });

  it('are kept in the save', () => {
    const traded = buildCorridor(exchange(exchange(met(), 'river'), 'village'), 'marsh');
    expect(deserialize(serialize(traded, 0)).state.exchanges).toEqual(traded.exchanges);
  });
});
