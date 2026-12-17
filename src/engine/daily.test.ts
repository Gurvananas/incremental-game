import { describe, expect, it } from 'vitest';
import { LEACHING_WEATHER, NITROGEN_LEACHING } from '../data/nitrogen';
import { runDay } from './daily';
import { makeState } from './testing';

describe('nitrogen leaching', () => {
  it('washes a share of the stock away on rainy days', () => {
    expect(LEACHING_WEATHER).toEqual(['rain', 'thunderstorm']);
    for (const weather of LEACHING_WEATHER) {
      const wet = makeState({ discoveries: ['symbiosis'], resources: { nitrogen: 50 }, weather });
      expect(runDay(wet, 1).resources.nitrogen).toBeCloseTo(50 * (1 - NITROGEN_LEACHING));
    }
  });

  it('leaves it on other days', () => {
    const dry = makeState({ discoveries: ['symbiosis'], resources: { nitrogen: 50 } });
    expect(
      runDay({ ...dry, weather: { ...dry.weather, kind: 'clear', daysLeft: 5 } }, 1).resources
        .nitrogen,
    ).toBe(50);
  });
});
