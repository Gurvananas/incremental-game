import { DAYS_PER_SEASON, OFFLINE_STEP_SECONDS, SECONDS_PER_DAY } from '../data/time';
import { fillResources, nextWeather, summonWindfall } from '../engine/debug';
import type { GameState } from '../engine/state';
import { advance } from '../engine/tick';
import { t } from '../i18n';
import { h } from './dom';

export interface DebugControls {
  getState(): GameState;
  setState(state: GameState): void;
  getSpeed(): number;
  setSpeed(speed: number): void;
}

const SPEEDS = [1, 10, 100] as const;

function button(label: string, onClick: () => void): HTMLButtonElement {
  const element = h('button', { text: label });
  element.type = 'button';
  element.addEventListener('click', onClick);
  return element;
}

/**
 * Shown in dev mode or with ?debug in the URL. Lets you test late eras without waiting.
 * Export, import and starting over are in the settings, for every player.
 */
export function mountDebugPanel(root: HTMLElement, controls: DebugControls): void {
  const speedButtons = SPEEDS.map((speed) =>
    button(`×${speed}`, () => {
      controls.setSpeed(speed);
      refresh();
    }),
  );
  const refresh = (): void => {
    speedButtons.forEach((element, i) => {
      element.setAttribute('aria-pressed', String(SPEEDS[i] === controls.getSpeed()));
    });
  };
  refresh();

  root.append(
    h('details', { className: 'debug' }, [
      h('summary', { text: t('debug.title') }),
      h('div', { className: 'debug-row' }, [
        h('span', { text: t('debug.speed') }),
        ...speedButtons,
      ]),
      h('div', { className: 'debug-row' }, [
        button(t('debug.skipSeason'), () => {
          const seconds = DAYS_PER_SEASON * SECONDS_PER_DAY;
          controls.setState(advance(controls.getState(), seconds, OFFLINE_STEP_SECONDS));
        }),
        button(t('debug.fill'), () => controls.setState(fillResources(controls.getState()))),
        button(t('debug.windfall'), () => controls.setState(summonWindfall(controls.getState()))),
        button(t('debug.weather'), () => controls.setState(nextWeather(controls.getState()))),
      ]),
    ]),
  );
}
