import { afterEach, describe, expect, it } from 'vitest';
import { ADAPTATION_IDS } from '../../data/adaptations';
import { DISCOVERY_IDS } from '../../data/discoveries';
import { NICHE_IDS } from '../../data/niches';
import { PERK_IDS } from '../../data/prestige';
import { PLANT_IDS } from '../../data/plants';
import { RESOURCE_IDS } from '../../data/resources';
import { SPECIES_IDS } from '../../data/species';
import { RITUAL_IDS } from '../../data/spirit';
import { NEIGHBOR_IDS } from '../../data/exchanges';
import { BIOME_IDS } from '../../data/territory';
import { TRIAL_IDS } from '../../data/trials';
import { WEATHER_KINDS } from '../../data/weather';
import { LOCALES, setLocale } from '../../i18n';
import { anchor, buildWiki, rich, type Block, type Inline, type Items, type Wiki } from './content';

afterEach(() => setLocale('en'));

function blockItems(block: Block): Items {
  switch (block.kind) {
    case 'paragraph':
      return [block.text];
    case 'list':
      return block.items;
    case 'formula':
      return [[block.text]];
    case 'table':
      return [block.head, ...block.rows.flatMap((row) => row.cells.flat())];
    case 'entries':
      return block.entries.flatMap((entry) => [
        [entry.title, entry.summary ?? '', ...entry.facts.map((fact) => fact.label)],
        ...entry.facts.flatMap((fact) => fact.items),
      ]);
  }
}

function parts(wiki: Wiki): Inline[] {
  return [
    wiki.title,
    wiki.intro,
    ...wiki.sections.flatMap((section) => [
      section.title,
      ...section.blocks.flatMap((block) => blockItems(block).flat()),
    ]),
  ];
}

function ids(wiki: Wiki): string[] {
  return wiki.sections.flatMap((section) => [
    section.id,
    ...section.blocks.flatMap((block) => {
      if (block.kind === 'entries') {
        return block.entries.map((entry) => entry.id);
      }
      if (block.kind === 'table') {
        return block.rows.flatMap((row) => (row.id === undefined ? [] : [row.id]));
      }
      return [];
    }),
  ]);
}

const texts = (wiki: Wiki): string[] =>
  parts(wiki).map((part) => (typeof part === 'string' ? part : part.text));

describe.each(LOCALES)('the wiki in %s', (locale) => {
  setLocale(locale);
  const wiki = buildWiki('1.2.3');
  setLocale('en');

  it('gives every element an anchor, once', () => {
    const all = ids(wiki);
    expect(new Set(all).size).toBe(all.length);
    const expected = [
      ...RESOURCE_IDS.map((id) => anchor('resource', id)),
      ...PLANT_IDS.map((id) => anchor('plant', id)),
      ...DISCOVERY_IDS.map((id) => anchor('discovery', id)),
      ...SPECIES_IDS.map((id) => anchor('species', id)),
      ...NICHE_IDS.map((id) => anchor('niche', id)),
      ...ADAPTATION_IDS.map((id) => anchor('adaptation', id)),
      ...WEATHER_KINDS.map((id) => anchor('weather', id)),
      ...PERK_IDS.map((id) => anchor('perk', id)),
      ...RITUAL_IDS.map((id) => anchor('ritual', id)),
      ...NEIGHBOR_IDS.map((id) => anchor('neighbor', id)),
      ...BIOME_IDS.map((id) => anchor('biome', id)),
      ...TRIAL_IDS.map((id) => anchor('trial', id)),
    ];
    for (const id of expected) {
      expect(all, id).toContain(id);
    }
  });

  it('only links to anchors that exist', () => {
    const all = new Set(ids(wiki));
    const links = parts(wiki).filter((part) => typeof part !== 'string');
    expect(links.length).toBeGreaterThan(100);
    for (const link of links) {
      expect(all, `${link.text} → ${link.href}`).toContain(link.href.slice(1));
    }
  });

  it('leaves no placeholder, empty link or broken number behind', () => {
    for (const text of texts(wiki)) {
      expect(text).not.toMatch(/[{}]|undefined|NaN|Infinity/);
    }
    for (const part of parts(wiki)) {
      if (typeof part !== 'string') {
        expect(part.text.trim(), part.href).not.toBe('');
      }
    }
  });

  it('shows the version', () => {
    expect(wiki.intro).toContain('1.2.3');
  });
});

describe('the English wiki', () => {
  const wiki = buildWiki('0.0.0');
  const entry = (id: string) =>
    wiki.sections
      .flatMap((section) => section.blocks)
      .flatMap((block) => (block.kind === 'entries' ? block.entries : []))
      .find((candidate) => candidate.id === id);
  const fact = (id: string, label: string): string =>
    (entry(id)?.facts.find((candidate) => candidate.label === label)?.items ?? [])
      .map((item) => item.map((part) => (typeof part === 'string' ? part : part.text)).join(''))
      .join(' · ');

  it('reads costs, growth times and requirements from the data', () => {
    expect(fact('plant-clover', 'Cost')).toBe('40 Sap · 5 Humus · ×1.15 for each one owned');
    expect(fact('plant-moss', 'Available')).toBe('After Wild grass ×1');
    expect(fact('plant-birch', 'Available')).toBe('With Lignification');
    // 200 game days of 2 seconds each.
    expect(fact('plant-hazel', 'Growth')).toBe(
      '200 days (6 min) to adulthood · takes 10 Nitrogen as it grows',
    );
  });

  it('describes old age, in game years and real time', () => {
    expect(fact('plant-birch', 'Old age')).toBe(
      'grows old between 12 and 18 years (about 3 h 20 min) · falls about 5 years later · ' +
        'when old: +0.02 Dead wood/s · when old: 1 Cavity niche · leaves 15 Dead wood when it falls',
    );
  });

  it('turns rare events into readable intervals', () => {
    // 0.0005 hazels a day: one every 2,000 days, five game years.
    expect(fact('species-jay', 'Gives')).toContain('each one plants a Hazel about every 5 years');
  });

  it('describes the threats with the numbers of the data', () => {
    expect(fact('threat-beetles', 'When')).toBe(
      'At least Pine ×5, making up 40% of the trees or more, during Drought or Heatwave',
    );
    expect(fact('threat-lightning', 'Counter')).toBe(
      'each Forest pond cuts the risk by 3%, at most −80%',
    );
    expect(fact('threat-lightning', 'Effect')).toBe(
      '15% chance a day: 1 to 3 plantations of one kind burn, but at least 1 of that kind always stays standing',
    );
  });
});

describe('the Fire in the English wiki', () => {
  const wiki = buildWiki('0.0.0');
  const fire = wiki.sections.find((section) => section.id === 'fire');
  const text = (fire?.blocks ?? [])
    .flatMap((block) => {
      if (block.kind === 'paragraph') {
        return [block.text];
      }
      if (block.kind === 'formula') {
        return [[block.text]];
      }
      if (block.kind === 'entries') {
        return block.entries.flatMap((entry) => [
          [entry.title, entry.summary ?? ''],
          ...entry.facts.flatMap((f) => f.items),
        ]);
      }
      return [];
    })
    .map((item) => item.map((part) => (typeof part === 'string' ? part : part.text)).join(''))
    .join(' | ');

  it('reads the gain formulas and the seed bank from the data', () => {
    expect(text).toContain('Ash = floor((biomass − 1k) / 100)');
    expect(text).toContain('each point adds 1% to all production');
    expect(text).toContain('one per living species above 10');
    expect(text).toContain('Pyrophytia ×2');
    expect(text).toContain('Every forest starts with 50 Humus and 5 Lichens, and oaks grow old');
    expect(text).toContain('at least as fast as with 250 Ash');
    expect(text).toContain(
      'keeps 10% of the Seeds, as many as its storage holds. As soon as the Oak can be planted',
    );
    expect(text).toContain('3 dormant seeds');
  });
});

describe('rich', () => {
  it('puts links where the placeholders are, in the order of the language', () => {
    const link = { text: 'Symbiosis', href: '#discovery-symbiosis' };
    expect(rich('wiki.req.discovery', { discovery: link })).toEqual(['With ', link]);
    setLocale('fr');
    expect(rich('wiki.req.discovery', { discovery: link })).toEqual(['Avec ', link]);
  });

  it('elides « de » before a link that starts with a vowel, in French', () => {
    setLocale('fr');
    const water = { text: 'Eau', href: '#resource-water' };
    const sap = { text: 'Sève', href: '#resource-sap' };
    expect(rich('effect.storage', { amount: '50', resource: water })).toEqual([
      '+',
      '50',
      ' de stockage d’',
      water,
    ]);
    expect(rich('effect.storage', { amount: '50', resource: sap })).toEqual([
      '+',
      '50',
      ' de stockage de ',
      sap,
    ]);
  });

  it('accepts a whole line as a placeholder', () => {
    expect(rich('wiki.plant.whenOld', { effect: ['+1 ', { text: 'Sap', href: '#x' }] })).toEqual([
      'when old: ',
      '+1 ',
      { text: 'Sap', href: '#x' },
    ]);
  });
});
