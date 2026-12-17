import { RESOURCE_IDS, type ResourceId } from '../data/resources';
import { WEATHER_KINDS } from '../data/weather';
import { WINDFALLS, WINDFALL_DAYS, WINDFALL_KINDS } from '../data/windfalls';
import { getCaps } from './production';
import type { GameState } from './state';

/** Debug helper: fills every resource up to its cap. */
export function fillResources(state: GameState): GameState {
  const caps = getCaps(state);
  const resources = {} as Record<ResourceId, number>;
  for (const id of RESOURCE_IDS) {
    resources[id] = caps[id];
  }
  return { ...state, resources };
}

/** Debug helper: a rare event now, each kind in turn, even before its resource appeared. */
export function summonWindfall(state: GameState): GameState {
  const kind = WINDFALL_KINDS[state.windfallCount % WINDFALL_KINDS.length] ?? 'windSeed';
  const id = state.windfallCount + 1;
  const slot = WINDFALLS[kind].weather === undefined ? 'windfall' : 'weatherWindfall';
  return {
    ...state,
    [slot]: { id, kind, until: state.days + WINDFALL_DAYS },
    windfallCount: id,
  };
}

/** How long a weather picked from the debug panel lasts, at least: time to look at it. */
const DEBUG_WEATHER_DAYS = 5;

/** Debug helper: the next kind of weather, at once, for a few days. */
export function nextWeather(state: GameState): GameState {
  const index = WEATHER_KINDS.indexOf(state.weather.kind);
  const kind = WEATHER_KINDS[(index + 1) % WEATHER_KINDS.length] ?? 'clear';
  return {
    ...state,
    weather: {
      ...state.weather,
      kind,
      daysLeft: Math.max(state.weather.daysLeft, DEBUG_WEATHER_DAYS),
    },
  };
}
