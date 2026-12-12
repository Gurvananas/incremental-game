import { getDate } from '../engine/calendar';
import type { GameState } from '../engine/state';
import { ADAPTATION_IDS } from '../data/adaptations';
import { SPECIES_IDS } from '../data/species';
import { murmur } from '../engine/actions';
import { adultTrees } from '../engine/forest';
import { getProduction } from '../engine/production';
import {
  getEra,
  isAdaptationAvailable,
  isBalanceActive,
  isResourceVisible,
  isSpeciesUnlocked,
} from '../engine/unlocks';
import { getLocale, t } from '../i18n';
import { button, classSlot, h, hiddenSlot, link, slot, textSlot } from './dom';
import { ASH_PRODUCTION_BONUS } from '../data/prestige';
import { canBurn } from '../engine/prestige';
import { activeAsh } from '../engine/trials';
import { createAdaptationsTab } from './adaptationsTab';
import { createBand } from './band/band';
import { createFireTab } from './fireTab';
import { createFaunaTab } from './faunaTab';
import { createForestTab, type Act } from './forestTab';
import { formatNumber, formatPercent, roman } from './format';
import type { Journal } from './journal';
import { createMyceliumTab } from './myceliumTab';
import { createNarrator } from './narrator';
import { pageHref } from './pages';
import { createResourcesPanel } from './resourcesPanel';
import { createRitualsTab, isRitualsTabOpen } from './ritualsTab';
import { createSettingsPanel, type SettingsControls } from './settingsPanel';
import { readShortcut, type Shortcut } from './shortcuts';
import { createWindfallView } from './windfallView';
import { createExchangesTab, isExchangesOpen } from './exchangesTab';
import { createTerritoryTab, isTerritoryOpen } from './territoryTab';

type TabId =
  | 'forest'
  | 'mycelium'
  | 'fauna'
  | 'adaptations'
  | 'exchanges'
  | 'spirit'
  | 'memory'
  | 'territory'
  | 'fire';

/** Keys typed into a field are text, not shortcuts. */
function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

export interface App {
  /** Writes only what changed since the last render. */
  render(state: GameState): void;
  /** Replaces the whole state (import, reset) without narrating the difference. */
  replace(state: GameState): void;
  openSettings(): void;
}

/** Builds the screen once; rendering then only writes what changed. */
export function mountApp(
  root: HTMLElement,
  journal: Journal,
  act: Act,
  settings: SettingsControls,
): App {
  const era = h('p', { className: 'era' });
  const setEra = textSlot(era);
  const date = h('p', { className: 'date' });
  const setDate = textSlot(date);
  const sky = h('p', { className: 'sky' });
  const setSky = textSlot(sky);
  const legacy = h('p', { className: 'balance ash' });
  const setLegacy = textSlot(legacy);
  const setLegacyHidden = hiddenSlot(legacy);
  const balance = h('p', { className: 'balance' });
  const setBalance = textSlot(balance);
  const setBalanceHidden = hiddenSlot(balance);
  const setBalanceTitle = slot((title: string) => {
    balance.title = title;
  });

  const band = createBand();
  const resources = createResourcesPanel();
  const forest = createForestTab(act);
  const mycelium = createMyceliumTab(act);
  const fauna = createFaunaTab(act);
  const adaptations = createAdaptationsTab(act);
  const exchanges = createExchangesTab(act);
  const spirit = createRitualsTab(act, 'spirit');
  const memory = createRitualsTab(act, 'memory');
  const territory = createTerritoryTab(act);
  const fire = createFireTab(act);
  const narrate = createNarrator(journal);
  const windfalls = createWindfallView(journal, act, (state) => state.windfall);
  const weatherWindfalls = createWindfallView(journal, act, (state) => state.weatherWindfall);
  // The wiki opens beside the game, which keeps growing meanwhile.
  const wikiLink = link(
    { className: 'wiki-link', text: t('wiki.link') },
    pageHref('wiki', getLocale()),
  );
  wikiLink.target = '_blank';
  wikiLink.rel = 'noopener';
  const settingsPanel = createSettingsPanel(settings);

  let active: TabId = 'forest';
  const open: Record<TabId, boolean> = {
    forest: true,
    mycelium: false,
    fauna: false,
    adaptations: false,
    exchanges: false,
    spirit: false,
    memory: false,
    territory: false,
    fire: false,
  };
  const applyTabs = (): void => {
    for (const tab of tabs) {
      tab.setHidden(!open[tab.id]);
      tab.setActive(tab.id === active);
      tab.setPanelHidden(tab.id !== active);
    }
  };
  const tabs = (
    [
      { id: 'forest', label: t('tab.forest'), panel: forest.element },
      { id: 'mycelium', label: t('tab.mycelium'), panel: mycelium.element },
      { id: 'fauna', label: t('tab.fauna'), panel: fauna.element },
      { id: 'adaptations', label: t('tab.adaptations'), panel: adaptations.element },
      { id: 'exchanges', label: t('tab.exchanges'), panel: exchanges.element },
      { id: 'spirit', label: t('tab.spirit'), panel: spirit.element },
      { id: 'memory', label: t('tab.memory'), panel: memory.element },
      { id: 'territory', label: t('tab.territory'), panel: territory.element },
      { id: 'fire', label: t('tab.fire'), panel: fire.element },
    ] as const
  ).map((tab) => {
    const element = button({ className: 'tab', text: tab.label }, [], () => {
      active = tab.id;
      applyTabs();
    });
    element.setAttribute('role', 'tab');
    return {
      ...tab,
      element,
      setHidden: hiddenSlot(element),
      setActive: classSlot(element, 'active'),
      setPanelHidden: hiddenSlot(tab.panel),
    };
  });

  root.append(
    h('header', { className: 'top' }, [
      h('h1', { text: t('game.title') }),
      era,
      balance,
      legacy,
      sky,
      date,
      h('span', { className: 'version', text: `v${__APP_VERSION__}` }),
      wikiLink,
      settingsPanel.button,
    ]),
    band.element,
    h('main', { className: 'layout' }, [
      resources.element,
      h('section', { className: 'panel center' }, [
        h(
          'nav',
          { className: 'tabs' },
          tabs.map((tab) => tab.element),
        ),
        ...tabs.map((tab) => tab.panel),
      ]),
      h('aside', { className: 'panel journal' }, [
        h('h2', { text: t('panel.journal') }),
        journal.element,
      ]),
    ]),
    settingsPanel.dialog,
  );

  const render = (state: GameState): void => {
    const calendar = getDate(state);
    const currentEra = getEra(state);
    setEra(t('era.label', { numeral: roman(currentEra), name: t(`era.${currentEra}`) }));
    setDate(
      t('calendar.date', {
        season: t(`season.${calendar.season}`),
        day: calendar.dayOfSeason,
        year: calendar.year,
      }),
    );

    const locale = getLocale();
    const modifiers = getProduction(state).modifiers;
    const skyParts = [t(`weather.${state.weather.kind}`)];
    if (adultTrees(state) > 0) {
      skyParts.push(t('canopy.label', { percent: formatPercent(modifiers.canopy, { locale }) }));
    }
    if (modifiers.mast) {
      skyParts.push(t('mast.label'));
    }
    setSky(skyParts.join(' · '));
    if (isBalanceActive(state)) {
      const { balance: value, balanceMultiplier } = modifiers;
      setBalance(
        t('balance.label', { value: formatNumber(Math.round(value * 10) / 10, { locale }) }),
      );
      setBalanceTitle(
        t('balance.tooltip', { percent: formatPercent(balanceMultiplier - 1, { locale }) }),
      );
    }
    setBalanceHidden(!isBalanceActive(state));

    open.mycelium = isResourceVisible(state, 'spores');
    open.fauna = SPECIES_IDS.some((id) => isSpeciesUnlocked(state, id));
    open.adaptations =
      state.adaptations.length > 0 || ADAPTATION_IDS.some((id) => isAdaptationAvailable(state, id));
    open.exchanges = isExchangesOpen(state);
    open.spirit = isRitualsTabOpen(state, 'spirit');
    open.memory = isRitualsTabOpen(state, 'memory');
    open.territory = isTerritoryOpen(state);
    open.fire = canBurn(state) || state.legacy.fires > 0 || state.legacy.dormantSeeds > 0;
    setLegacyHidden(state.legacy.ash === 0);
    setLegacy(
      t('ash.label', {
        value: state.legacy.ash,
        percent: formatPercent(activeAsh(state) * ASH_PRODUCTION_BONUS, { locale }),
      }),
    );
    if (!open[active]) {
      active = 'forest';
    }
    applyTabs();

    band.render(state);
    // Both tabs are kept up to date, so switching tabs never shows stale buttons.
    resources.render(state);
    forest.render(state);
    mycelium.render(state);
    fauna.render(state);
    adaptations.render(state);
    exchanges.render(state);
    spirit.render(state);
    memory.render(state);
    territory.render(state);
    fire.render(state);
    narrate.observe(state);
    windfalls.render(state);
    weatherWindfalls.render(state);
  };

  const runShortcut = (shortcut: Shortcut): boolean => {
    switch (shortcut.kind) {
      case 'tab': {
        // The n-th tab shown, counted from the left.
        const tab = tabs.filter((each) => open[each.id])[shortcut.index];
        if (tab === undefined) {
          return false;
        }
        active = tab.id;
        applyTabs();
        return true;
      }
      case 'murmur':
        act(murmur);
        return true;
      case 'settings':
        settingsPanel.open();
        return true;
    }
  };
  // Never while typing, nor behind the settings dialog (Escape closes it by itself).
  document.addEventListener('keydown', (event) => {
    if (!settings.get().shortcuts || settingsPanel.dialog.open || isTyping(event.target)) {
      return;
    }
    const shortcut = readShortcut(event);
    if (shortcut !== null && runShortcut(shortcut)) {
      event.preventDefault();
    }
  });

  return {
    render,
    replace(state) {
      narrate.rebase(state);
      render(state);
    },
    openSettings: () => settingsPanel.open(),
  };
}
