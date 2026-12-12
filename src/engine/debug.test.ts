import { describe, expect, it } from 'vitest';
import { nextWeather } from './debug';
import { makeState } from './testing';

describe('nextWeather (debug)', () => {
  it('goes through every weather in turn', () => {
    const state = makeState({ weather: 'storm' });
    expect(nextWeather(state).weather.kind).toBe('clear');
    expect(nextWeather(nextWeather(state)).weather.kind).toBe('rain');
  });

  it('leaves the picked weather a few days to be seen', () => {
    const state = makeState({ weather: 'clear' });
    const next = nextWeather({ ...state, weather: { ...state.weather, daysLeft: 0 } });
    expect(next.weather.daysLeft).toBeGreaterThan(0);
    expect(state.weather.kind).toBe('clear');
  });
});
