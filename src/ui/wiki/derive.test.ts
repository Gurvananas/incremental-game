import { describe, expect, it } from 'vitest';
import { SEASONS } from '../../data/time';
import { WEATHER_KINDS } from '../../data/weather';
import {
  beetleShields,
  consumersOf,
  discoveryEra,
  eraContent,
  eraOpener,
  erasInGame,
  leadsTo,
  nicheProviders,
  plantEra,
  predatorsOf,
  producersOf,
  speciesEra,
  storageSourcesOf,
  unlockedBy,
  waterKeepers,
  weatherChance,
} from './derive';

const ids = (refs: readonly { id: string }[]): string[] => refs.map((ref) => ref.id);

describe('eras', () => {
  it('puts a discovery in the era it opens, else in the latest era it needs', () => {
    expect(discoveryEra('symbiosis')).toBe(1);
    expect(discoveryEra('flowering')).toBe(2);
    expect(discoveryEra('pollination')).toBe(2);
    expect(discoveryEra('predation')).toBe(3);
    expect(discoveryEra('migration')).toBe(4);
    expect(discoveryEra('canopy')).toBe(5);
  });

  it('dates plantations and species by what unlocks them', () => {
    expect(plantEra('grass')).toBe(1);
    expect(plantEra('lichen')).toBe(1); // needs only Wild grass
    expect(plantEra('flowers')).toBe(2);
    expect(plantEra('birch')).toBe(4);
    expect(speciesEra('earthworm')).toBe(1);
    expect(speciesEra('fox')).toBe(3);
  });

  it('lists the eras the data reaches, each with its opening discovery', () => {
    expect(erasInGame()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(eraOpener(1)).toBeUndefined();
    expect(eraOpener(4)).toBe('lignification');
    expect(ids(eraContent(1))).toEqual(['grass', 'moss', 'lichen', 'clover', 'earthworm']);
    expect(ids(eraContent(5))).toEqual([
      'oak',
      'beech',
      'motherTree',
      'roeDeer',
      'tawnyOwl',
      'wolf',
      'firefly',
    ]);
    expect(ids(eraContent(6))).toEqual(['venerable', 'sacredGrove', 'beaver', 'heron', 'chamois']);
  });
});

describe('weatherChance', () => {
  it('turns the weights of a season into chances', () => {
    // Autumn weights: clear 4, rain 4, fog 2, storm 1.5.
    expect(weatherChance('storm', 'autumn')).toBeCloseTo(1.5 / 11.5);
    expect(weatherChance('heatwave', 'winter')).toBe(0);
  });

  it('adds up to one in every season', () => {
    for (const season of SEASONS) {
      const total = WEATHER_KINDS.reduce((sum, kind) => sum + weatherChance(kind, season), 0);
      expect(total, season).toBeCloseTo(1);
    }
  });
});

describe('resource links', () => {
  it('finds who makes a resource, old trees included', () => {
    expect(ids(producersOf('spores'))).toEqual([
      'lichen',
      'hazel',
      'birch',
      'pine',
      'fungi',
      'oak',
      'beech',
      'motherTree',
    ]);
    expect(ids(producersOf('songs'))).toEqual(['tit', 'tawnyOwl', 'heron']);
    expect(ids(producersOf('deadwood'))).toEqual([
      'hazel',
      'birch',
      'pine',
      'oak',
      'beech',
      'venerable',
    ]);
  });

  it('finds who drinks water and who eats a food, fallback foods included', () => {
    expect(ids(consumersOf('water'))).toContain('grass');
    expect(ids(consumersOf('water'))).not.toContain('lichen');
    expect(ids(consumersOf('berries'))).toEqual(['tit', 'fox', 'squirrel', 'jay']);
  });

  it('finds what raises a storage cap', () => {
    expect(storageSourcesOf('seeds')).toContainEqual({ kind: 'discovery', id: 'dispersal' });
    expect(storageSourcesOf('water')).toContainEqual({ kind: 'adaptation', id: 'taproots' });
    expect(storageSourcesOf('water')).toContainEqual({ kind: 'species', id: 'ant' });
  });
});

describe('links between things', () => {
  it('lists what a discovery unlocks and what follows it', () => {
    expect(ids(unlockedBy('lignification'))).toEqual([
      'birch',
      'pine',
      'taproots',
      'waxyLeaves',
      'dormantBuds',
      'lateBlooming',
      'thickBark',
      'territorialSong',
    ]);
    expect(leadsTo('lignification')).toEqual(['decomposition', 'migration', 'canopy']);
  });

  it('lists who offers a niche, old trees and animals included', () => {
    expect(nicheProviders('cavity')).toEqual([
      { ref: { kind: 'plant', id: 'birch' }, count: 1, old: true },
      { ref: { kind: 'plant', id: 'pine' }, count: 1, old: true },
      { ref: { kind: 'plant', id: 'hollowStump' }, count: 1, old: false },
      { ref: { kind: 'plant', id: 'oak' }, count: 2, old: true },
      { ref: { kind: 'plant', id: 'beech' }, count: 1, old: true },
      { ref: { kind: 'plant', id: 'motherTree' }, count: 2, old: false },
      { ref: { kind: 'plant', id: 'venerable' }, count: 3, old: false },
      { ref: { kind: 'species', id: 'woodpecker' }, count: 0.5, old: false },
    ]);
  });

  it('finds the counters of threats', () => {
    expect(predatorsOf(['rabbit'])).toEqual(['fox', 'tawnyOwl', 'wolf']);
    expect(ids(waterKeepers())).toEqual(['moss', 'pond', 'taproots', 'waxyLeaves']);
    expect(beetleShields().map((shield) => [shield.ref.id, shield.share])).toEqual([
      ['woodpecker', 0.05],
      ['thickBark', 0.5],
    ]);
  });
});
