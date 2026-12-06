import { PERKS, PERK_IDS } from '../data/prestige';
import { ASH_PRODUCTION_BONUS, DORMANT_SEED_BONUS, TRIAL_ASH_SHARE } from '../data/prestige';
import { buyPerk, burn, canBurn, canStartTrial, getFireGains, perkCost } from '../engine/prestige';
import { TRIAL_DORMANT_SEEDS, TRIAL_GOAL_ERA, TRIAL_IDS } from '../data/trials';
import type { GameState } from '../engine/state';
import { getLocale, t } from '../i18n';
import { describePerk, describeTrialConstraint, describeTrialReward } from './describe';
import { button, h, hiddenSlot, slot, textSlot } from './dom';
import type { Act } from './forestTab';
import { formatNumber, formatPercent, roman } from './format';

/** The Fire: a preview of what burning gives now, the button, and the seed bank. */
export function createFireTab(act: Act): {
  element: HTMLElement;
  render: (state: GameState) => void;
} {
  const locked = h('p', { className: 'muted', text: t('fire.locked') });
  const setLockedHidden = hiddenSlot(locked);
  const lines = ['biomass', 'species', 'ash', 'seeds'].map(() => {
    const element = h('li');
    return { element, set: textSlot(element) };
  });
  const burnButton = button({ className: 'card fire-button', text: t('fire.button') }, [], () => {
    if (window.confirm(t('fire.confirm'))) {
      act(burn);
    }
  });
  const setBurnDisabled = slot((disabled: boolean) => {
    burnButton.disabled = disabled;
  });
  const legacy = h('p', { className: 'muted' });
  const setLegacy = textSlot(legacy);
  const setLegacyHidden = hiddenSlot(legacy);

  const bankIntro = h('p', { className: 'muted' });
  const setBankIntro = textSlot(bankIntro);
  const perks = PERK_IDS.map((id) => {
    const level = h('span', { className: 'card-count' });
    const cost = h('span', { className: 'cost' });
    const element = button(
      { className: 'card' },
      [
        h('span', { className: 'card-head' }, [
          h('span', { className: 'card-name', text: t(`perk.${id}.name`) }),
          level,
        ]),
        cost,
        h('span', { className: 'card-effect', text: describePerk(id) }),
      ],
      () => act((state) => buyPerk(state, id)),
    );
    return {
      id,
      element,
      setLevel: textSlot(level),
      setCost: textSlot(cost),
      setDisabled: slot((disabled: boolean) => {
        element.disabled = disabled;
      }),
    };
  });
  const bank = h('section', { className: 'bank' }, [
    h('h3', { text: t('bank.title') }),
    bankIntro,
    h(
      'div',
      { className: 'cards' },
      perks.map((perk) => perk.element),
    ),
  ]);
  const setBankHidden = hiddenSlot(bank);

  const current = h('p', { className: 'intro' });
  const setCurrent = textSlot(current);
  const setCurrentHidden = hiddenSlot(current);
  const trials = TRIAL_IDS.map((id) => {
    const status = h('span', { className: 'card-count' });
    const element = button(
      { className: 'card' },
      [
        h('span', { className: 'card-head' }, [
          h('span', { className: 'card-name', text: t(`trial.${id}.name`) }),
          status,
        ]),
        h('span', { className: 'card-effect', text: describeTrialConstraint(id) }),
        h('span', {
          className: 'card-effect',
          text: t('trials.reward', { reward: describeTrialReward(id) }),
        }),
      ],
      () => {
        if (window.confirm(t('trials.confirm', { name: t(`trial.${id}.name`) }))) {
          act((state) => burn(state, id));
        }
      },
    );
    return {
      id,
      setStatus: textSlot(status),
      setDisabled: slot((disabled: boolean) => {
        element.disabled = disabled;
      }),
      element,
    };
  });
  const trialsSection = h('section', { className: 'bank' }, [
    h('h3', { text: t('trials.title') }),
    h('p', {
      className: 'muted',
      text: t('trials.intro', {
        numeral: roman(TRIAL_GOAL_ERA),
        seeds: formatNumber(TRIAL_DORMANT_SEEDS, { locale: getLocale() }),
        ash: formatPercent(TRIAL_ASH_SHARE, { locale: getLocale() }),
      }),
    }),
    h(
      'div',
      { className: 'cards' },
      trials.map((trial) => trial.element),
    ),
  ]);
  const setTrialsHidden = hiddenSlot(trialsSection);

  const gainsList = h(
    'ul',
    { className: 'fire-gains' },
    lines.map((line) => line.element),
  );
  const setGainsHidden = hiddenSlot(gainsList);
  const setButtonHidden = hiddenSlot(burnButton);
  const element = h('div', {}, [
    h('p', { className: 'muted intro', text: t('fire.intro') }),
    current,
    locked,
    gainsList,
    burnButton,
    legacy,
    bank,
    trialsSection,
  ]);

  return {
    element,
    render(state) {
      const locale = getLocale();
      const open = canBurn(state);
      setLockedHidden(open);
      setGainsHidden(!open);
      setButtonHidden(!open);
      setBurnDisabled(!open);
      const gains = getFireGains(state);
      const [biomass, species, ash, seeds] = lines;
      biomass?.set(t('fire.biomass', { value: formatNumber(gains.biomass, { locale }) }));
      species?.set(t('fire.species', { count: gains.species }));
      ash?.set(
        t('fire.ash', {
          count: gains.ash,
          percent: formatPercent(gains.ash * ASH_PRODUCTION_BONUS, { locale }),
        }),
      );
      seeds?.set(t('fire.seeds', { count: gains.dormantSeeds }));

      const { fires, notebook, dormantSeeds } = state.legacy;
      setLegacyHidden(fires === 0);
      setLegacy(t('fire.legacy', { fires, seen: notebook.length }));

      setCurrentHidden(state.trial === null);
      if (state.trial !== null) {
        setCurrent(
          t(state.legacy.trials.includes(state.trial) ? 'trials.currentWon' : 'trials.current', {
            name: t(`trial.${state.trial}.name`),
            numeral: roman(TRIAL_GOAL_ERA),
          }),
        );
      }
      setTrialsHidden(state.legacy.perks.controlledFires === 0);
      for (const trial of trials) {
        const won = state.legacy.trials.includes(trial.id);
        trial.setStatus(
          won ? t('trials.won') : state.trial === trial.id ? t('trials.running') : '',
        );
        trial.setDisabled(!canStartTrial(state, trial.id));
      }

      const anything = fires > 0 || dormantSeeds > 0;
      setBankHidden(!anything);
      setBankIntro(
        t('bank.intro', {
          count: dormantSeeds,
          percent: formatPercent(dormantSeeds * DORMANT_SEED_BONUS, { locale }),
        }),
      );
      for (const perk of perks) {
        const level = state.legacy.perks[perk.id];
        perk.setLevel(t('bank.level', { level, max: PERKS[perk.id].maxLevel }));
        const cost = perkCost(state, perk.id);
        perk.setCost(cost === null ? '' : t('bank.cost', { cost }));
        perk.setDisabled(cost === null || dormantSeeds < cost);
      }
    },
  };
}
