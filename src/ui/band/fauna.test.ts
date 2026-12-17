import { describe, expect, it } from 'vitest';
import { SPECIES, SPECIES_IDS } from '../../data/species';
import { SEASONS } from '../../data/time';
import { makeState } from '../../engine/testing';
import {
  FAUNA,
  FAUNA_IDS,
  WHITE_STAG,
  animalsShown,
  faunaCounts,
  isAbout,
  placeAnimal,
  showsFertileBolt,
  showsWhiteStag,
} from './fauna';

describe('animals shown for a population', () => {
  it('shows none below one individual, then one more each time it doubles', () => {
    expect(animalsShown(0, 5)).toBe(0);
    expect(animalsShown(0.9, 5)).toBe(0);
    expect(animalsShown(1, 5)).toBe(1);
    expect(animalsShown(1.9, 5)).toBe(1);
    expect(animalsShown(2, 5)).toBe(2);
    expect(animalsShown(7.9, 5)).toBe(3);
    expect(animalsShown(8, 5)).toBe(4);
  });

  it('never shows more than the cap of the species', () => {
    expect(animalsShown(1e6, 3)).toBe(3);
  });
});

describe('fauna of the band', () => {
  it('shows every species but those living underground', () => {
    expect([...FAUNA_IDS].sort()).toEqual(
      SPECIES_IDS.filter((id) => id !== 'earthworm' && id !== 'ant').sort(),
    );
  });

  it('hides the sleepers in winter and the fireflies out of their season', () => {
    for (const id of FAUNA_IDS) {
      for (const season of SEASONS) {
        const def = SPECIES[id];
        const asleep = def.hibernates && season === 'winter';
        const outOfSeason = def.activeSeason !== null && def.activeSeason !== season;
        expect(isAbout(id, season), `${id} in ${season}`).toBe(!asleep && !outOfSeason);
      }
    }
    expect(isAbout('bee', 'winter')).toBe(false);
    expect(isAbout('fox', 'winter')).toBe(true);
    expect(isAbout('firefly', 'summer')).toBe(true);
    expect(isAbout('firefly', 'spring')).toBe(false);
  });

  it('counts the animals of each species from the population', () => {
    const state = makeState({ animals: { fox: 9, bee: 40, earthworm: 100 } });
    const summer = faunaCounts(state, 'summer');
    expect(summer.fox).toBe(4);
    expect(summer.bee).toBe(FAUNA.bee.cap);
    expect(summer.wolf).toBe(0);
    expect('earthworm' in summer).toBe(false);
    expect(faunaCounts(state, 'winter').bee).toBe(0);
  });
});

describe('placeAnimal', () => {
  it('always gives the same place to the same animal', () => {
    expect(placeAnimal('fox', 2)).toEqual(placeAnimal('fox', 2));
    expect(placeAnimal('fox', 2)).not.toEqual(placeAnimal('fox', 3));
  });

  it('keeps every animal inside the band, its feet in its zone', () => {
    for (const id of FAUNA_IDS) {
      for (let slot = 0; slot < FAUNA[id].cap; slot++) {
        const animal = placeAnimal(id, slot);
        expect(animal.zone).toBe(FAUNA[id].zone);
        expect(animal.x).toBeGreaterThan(0);
        expect(animal.x).toBeLessThan(1);
        expect(animal.ground).toBeLessThanOrEqual(1);
        expect(animal.ground - animal.height, id).toBeGreaterThan(0);
        expect(animal.phase).toBeGreaterThanOrEqual(0);
        expect(animal.phase).toBeLessThan(1);
      }
    }
  });

  it('spreads the animals of a species across the band', () => {
    const xs = Array.from({ length: 8 }, (_, slot) => placeAnimal('firefly', slot).x).sort();
    const gaps = xs.slice(1).map((x, i) => x - (xs[i] ?? 0));
    expect(Math.min(...gaps)).toBeGreaterThan(0.02);
  });

  it('puts the white stag inside the band', () => {
    expect(WHITE_STAG.ground - WHITE_STAG.height).toBeGreaterThan(0);
    expect(WHITE_STAG.x).toBeGreaterThan(0);
    expect(WHITE_STAG.x).toBeLessThan(1);
  });
});

describe('showsWhiteStag', () => {
  it('shows the stag only during its rare event', () => {
    const state = makeState();
    expect(showsWhiteStag(state)).toBe(false);
    expect(showsWhiteStag({ windfall: { id: 1, kind: 'whiteStag', until: 10 } })).toBe(true);
    expect(showsWhiteStag({ windfall: { id: 1, kind: 'windSeed', until: 10 } })).toBe(false);
  });
});

describe('showsFertileBolt', () => {
  it('shows the bolt only while a fertile storm waits', () => {
    expect(showsFertileBolt(makeState())).toBe(false);
    expect(showsFertileBolt({ weatherWindfall: { id: 1, kind: 'fertileStorm', until: 10 } })).toBe(
      true,
    );
  });
});
