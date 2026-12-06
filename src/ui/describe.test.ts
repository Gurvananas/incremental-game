import { afterEach, describe, expect, it } from 'vitest';
import { setLocale } from '../i18n';
import { describeTrialReward } from './describe';

afterEach(() => setLocale('en'));

describe('describeTrialReward', () => {
  it('elides « de » in French', () => {
    setLocale('fr');
    expect(describeTrialReward('eternalDrought')).toBe('+50 % d’Eau pour : Mousse');
  });
});
