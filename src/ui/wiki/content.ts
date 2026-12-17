import { CALL_COST, CALL_INDIVIDUALS, MURMUR_SAP } from '../../data/actions';
import { ADAPTATIONS, ADAPTATION_IDS, type AdaptationId } from '../../data/adaptations';
import {
  BASE_RAIN_PER_SECOND,
  GROWTH_PAUSED_SEASONS,
  SEASON_PRODUCTION_MULTIPLIER,
  SEASON_RAIN_MULTIPLIER,
} from '../../data/climate';
import { DISCOVERIES, DISCOVERY_IDS, type DiscoveryId } from '../../data/discoveries';
import {
  BALANCE_BONUS_PER_POINT,
  LEAVING_PER_DAY,
  MAX_PREDATION_PER_DAY,
  OVERGRAZING_MAX_SLOWDOWN,
  OVERGRAZING_THRESHOLD,
  PEST_MAX_SAP_LOSS,
  PEST_THRESHOLD,
  STARVATION_PER_DAY,
} from '../../data/ecology';
import type { Era } from '../../data/eras';
import {
  LAND_SURFACE,
  LIFESPAN_SPREAD,
  MAX_CANOPY,
  MAX_HUMUS_PENALTY,
  SHADE_BASE,
  YOUNG_PRODUCTION,
} from '../../data/forest';
import { NICHE_IDS, type NicheAmounts, type NicheId } from '../../data/niches';
import {
  DEADWOOD_NITROGEN,
  DECOMPOSER_PLANTS,
  DECOMPOSER_SPECIES,
  DROPPINGS_NITROGEN,
  LEACHING_WEATHER,
  NITROGEN_FIXERS,
  NITROGEN_LEACHING,
  NITROGEN_STARVED_GROWTH,
  NITROGEN_TO_GROW,
  SATURATION_PRODUCTION,
  SATURATION_SENSITIVE,
  SATURATION_SHARE,
  SATURATION_WARNING_SHARE,
} from '../../data/nitrogen';
import {
  ASH_BIOMASS_PER_POINT,
  ASH_BIOMASS_THRESHOLD,
  ASH_AGEING_PER_POINT,
  ASH_AGEING_PLANTS,
  ASH_PRODUCTION_BONUS,
  DORMANT_SEED_BONUS,
  TRIAL_ASH_SHARE,
  DORMANT_SPECIES_THRESHOLD,
  FIRE_MIN_ERA,
  PERKS,
  PERK_IDS,
} from '../../data/prestige';
import { PLANTS, PLANT_IDS, type PlantId, type Requirement } from '../../data/plants';
import {
  RESOURCE_DEFS,
  RESOURCES,
  RESOURCE_IDS,
  type Amounts,
  type ResourceId,
} from '../../data/resources';
import { SPECIES, SPECIES_IDS, type SpeciesId } from '../../data/species';
import { RITUALS, RITUAL_COST_GROWTH, RITUAL_IDS, type RitualId } from '../../data/spirit';
import { AMBER_MATURING_PER_DAY, AMBER_REQUIRES } from '../../data/memory';
import { TRIAL_DORMANT_SEEDS, TRIAL_GOAL_ERA, TRIAL_IDS } from '../../data/trials';
import {
  BIOMES,
  BIOME_COST,
  BIOME_COST_GROWTH,
  BIOME_IDS,
  TERRITORY_REQUIRES,
} from '../../data/territory';
import {
  CORRIDOR_COST,
  EXCHANGES_REQUIRE,
  MIGRATION_DAYS,
  MIGRATION_SEASONS,
  NEIGHBORS,
  NEIGHBOR_IDS,
  TRUST_BONUS,
  TRUST_BONUS_FROM,
  TRUST_MAX,
  TRUST_PER_EXCHANGE,
  TRUST_START,
  VILLAGE_CUTS_BELOW,
  VILLAGE_CUTS_PER_SEASON,
  VILLAGE_TRUST_LOSS_PER_YEAR,
} from '../../data/exchanges';
import {
  BEETLE_CALM_DAYS,
  BEETLE_DEATH_PER_DAY,
  BEETLE_MAX_SHIELD,
  BEETLE_MIN_PINES,
  BEETLE_PINE_SHARE,
  BEETLE_RISK_DAYS,
  DROUGHT_PRODUCTION,
  DROUGHT_SEEDLING_DEATH_PER_DAY,
  DROUGHT_WATER_SHARE,
  LIGHTNING_CHANCE_PER_DAY,
  LIGHTNING_MAX_BURNED,
  LIGHTNING_MAX_SHIELD,
  LIGHTNING_POND_SHIELD,
  LIGHTNING_SPARED,
  STORM_FALL_ADULT_PER_DAY,
  STORM_FALL_OLD_PER_DAY,
} from '../../data/threats';
import {
  DAYS_PER_SEASON,
  DAYS_PER_YEAR,
  OFFLINE_MAX_SECONDS,
  SEASONS,
  SECONDS_PER_DAY,
} from '../../data/time';
import {
  MAST_SEED_MULTIPLIER,
  MAST_YEARS_MAX,
  MAST_YEARS_MIN,
  WEATHER,
  WEATHER_KINDS,
  type WeatherKind,
} from '../../data/weather';
import {
  WINDFALLS,
  WINDFALL_CHANCE_PER_DAY,
  WINDFALL_DAYS,
  WINDFALL_KINDS,
} from '../../data/windfalls';
import { speciesIn } from '../../engine/habitat';
import { elide, getLocale, t, type MessageKey } from '../../i18n';
import {
  adaptationName,
  describeGift,
  describeTrialConstraint,
  describeTrialReward,
  describePerk,
  discoveryName,
  nicheName,
  plantName,
  resourceName,
  ritualName,
  speciesName,
} from '../describe';
import { formatDuration, formatNumber, formatPercent, roman } from '../format';
import * as derive from './derive';

/**
 * The wiki, built from the game data and texts: no DOM here (see render.ts), so
 * tests can check every page, link and number in every language.
 */

export interface Link {
  readonly text: string;
  /** Always an anchor on the wiki page: "#plant-grass". */
  readonly href: string;
}

/** A piece of text, or a link to another part of the wiki. */
export type Inline = string | Link;
/** One line of text with links in it. */
export type Rich = readonly Inline[];
/** Several short pieces shown one after the other (separated by the stylesheet). */
export type Items = readonly Rich[];

export interface Fact {
  readonly label: string;
  readonly items: Items;
}

/** One card: a plantation, a species, a discovery... */
export interface Entry {
  readonly id: string;
  readonly title: string;
  readonly summary?: string;
  readonly facts: readonly Fact[];
}

export interface Row {
  readonly id?: string;
  readonly cells: readonly Items[];
}

export type Block =
  | { readonly kind: 'paragraph'; readonly text: Rich }
  | { readonly kind: 'list'; readonly items: Items }
  | { readonly kind: 'formula'; readonly text: string }
  | { readonly kind: 'table'; readonly head: readonly string[]; readonly rows: readonly Row[] }
  | { readonly kind: 'entries'; readonly entries: readonly Entry[] };

export const SECTION_IDS = [
  'start',
  'eras',
  'resources',
  'plants',
  'discoveries',
  'fauna',
  'niches',
  'adaptations',
  'exchanges',
  'spirit',
  'memory',
  'territory',
  'seasons',
  'weather',
  'windfalls',
  'growth',
  'nitrogen',
  'balance',
  'threats',
  'fire',
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export interface Section {
  readonly id: SectionId;
  readonly title: string;
  readonly blocks: readonly Block[];
}

export interface Wiki {
  readonly title: string;
  readonly intro: string;
  readonly sections: readonly Section[];
}

type AnchorKind =
  | 'era'
  | 'resource'
  | 'plant'
  | 'discovery'
  | 'species'
  | 'niche'
  | 'adaptation'
  | 'ritual'
  | 'neighbor'
  | 'biome'
  | 'trial'
  | 'weather'
  | 'windfall'
  | 'threat'
  | 'perk';

/** Id of the element that describes something: "plant-grass", "era-2". */
export function anchor(kind: AnchorKind, id: string | number): string {
  return `${kind}-${id}`;
}

const THREAT_IDS = [
  'drought',
  'storm',
  'beetles',
  'lightning',
  'overgrazing',
  'pests',
  'frost',
  'saturation',
] as const;
type ThreatId = (typeof THREAT_IDS)[number];

// Numbers always go through ui/format.ts.
const num = (value: number): string => formatNumber(value, { locale: getLocale() });
const pct = (ratio: number): string => formatPercent(ratio, { locale: getLocale() });
const realTime = (days: number): string => formatDuration(days * SECONDS_PER_DAY);

/** The text a placeholder's value starts with, for French elision. */
function firstWord(value: Inline | Rich): string {
  if (typeof value === 'string') {
    return value;
  }
  if ('href' in value) {
    return value.text;
  }
  const head = value[0];
  return head === undefined ? '' : typeof head === 'string' ? head : head.text;
}

/**
 * Fills a text's {placeholders} with text or links, keeping the word order of
 * each language. Unknown placeholders stay visible, as with t().
 */
export function rich(key: MessageKey, params: Readonly<Record<string, Inline | Rich>> = {}): Rich {
  const template = t(key);
  const parts: Inline[] = [];
  let last = 0;
  for (const match of template.matchAll(/\{(\w+)\}/g)) {
    const value = params[match[1] ?? ''] ?? match[0];
    parts.push(elide(template.slice(last, match.index), firstWord(value)));
    if (typeof value === 'string' || 'href' in value) {
      parts.push(value);
    } else {
      parts.push(...value);
    }
    last = match.index + match[0].length;
  }
  parts.push(template.slice(last));
  return parts.filter((part) => part !== '');
}

const to = (text: string, id: string): Link => ({ text, href: `#${id}` });
const resourceLink = (id: ResourceId): Link => to(resourceName(id), anchor('resource', id));
const plantLink = (id: PlantId): Link => to(plantName(id), anchor('plant', id));
const speciesLink = (id: SpeciesId): Link => to(speciesName(id), anchor('species', id));
const discoveryLink = (id: DiscoveryId): Link => to(discoveryName(id), anchor('discovery', id));
const adaptationLink = (id: AdaptationId): Link => to(adaptationName(id), anchor('adaptation', id));
const ritualLink = (id: RitualId): Link => to(ritualName(id), anchor('ritual', id));
const nicheLink = (id: NicheId): Link => to(nicheName(id), anchor('niche', id));
const weatherLink = (id: WeatherKind): Link => to(t(`weather.${id}`), anchor('weather', id));
const threatLink = (id: ThreatId): Link => to(t(`wiki.threat.${id}.name`), anchor('threat', id));
const sectionLink = (id: SectionId): Link => to(t(`wiki.section.${id}`), id);
const eraLink = (era: Era): Link => to(eraName(era), anchor('era', era));
const eraName = (era: Era): string =>
  t('era.label', { numeral: roman(era), name: t(`era.${era}`) });

function refLink(ref: derive.Ref): Link {
  switch (ref.kind) {
    case 'plant':
      return plantLink(ref.id);
    case 'species':
      return speciesLink(ref.id);
    case 'discovery':
      return discoveryLink(ref.id);
    case 'adaptation':
      return adaptationLink(ref.id);
    case 'ritual':
      return ritualLink(ref.id);
  }
}

const links = (refs: readonly derive.Ref[]): Items => refs.map((ref) => [refLink(ref)]);

/** A fact only shows when it has something to say. */
function fact(label: MessageKey, items: Items): Fact[] {
  return items.length > 0 ? [{ label: t(label), items }] : [];
}

function costItems(cost: Amounts): Items {
  return RESOURCE_IDS.flatMap((id) => {
    const value = cost[id];
    return value === undefined ? [] : [[`${num(value)} `, resourceLink(id)]];
  });
}

function producesItems(produces: Amounts): Items {
  return RESOURCE_IDS.flatMap((id) => {
    const value = produces[id];
    return value === undefined
      ? []
      : [rich('effect.produces', { amount: num(value), resource: resourceLink(id) })];
  });
}

function storageItems(storage: Amounts): Items {
  return RESOURCE_IDS.flatMap((id) => {
    const value = storage[id];
    return value === undefined
      ? []
      : [rich('effect.storage', { amount: num(value), resource: resourceLink(id) })];
  });
}

function nicheItems(niches: NicheAmounts, key: MessageKey = 'effect.niches'): Items {
  return NICHE_IDS.flatMap((id) => {
    const count = niches[id];
    return count === undefined ? [] : [rich(key, { count: num(count), niche: nicheLink(id) })];
  });
}

function multiplierItems(storage: Amounts, production: Amounts): Items {
  return RESOURCE_IDS.flatMap((id) => {
    const items: Rich[] = [];
    const cap = storage[id];
    if (cap !== undefined) {
      items.push(
        rich('effect.storageMultiplier', { resource: resourceLink(id), factor: num(cap) }),
      );
    }
    const boost = production[id];
    if (boost !== undefined) {
      items.push(
        rich('effect.productionMultiplier', { resource: resourceLink(id), factor: num(boost) }),
      );
    }
    return items;
  });
}

function requirementItems(requires: Requirement): Items {
  const items: Rich[] = [];
  for (const id of PLANT_IDS) {
    const count = requires.plants?.[id];
    if (count !== undefined) {
      items.push(rich('wiki.req.plant', { count: num(count), plant: plantLink(id) }));
    }
  }
  for (const id of requires.discoveries ?? []) {
    items.push(rich('wiki.req.discovery', { discovery: discoveryLink(id) }));
  }
  return items.length > 0 ? items : [rich('wiki.req.start')];
}

function discoveriesNeeded(requires: readonly DiscoveryId[]): Items {
  return requires.length > 0
    ? requires.map((id) => rich('wiki.req.discovery', { discovery: discoveryLink(id) }))
    : [rich('wiki.req.start')];
}

// Sections

function startSection(): Block[] {
  const fauna = derive.faunaDiscovery();
  const adaptations = derive.adaptationsDiscovery();
  const spirit = derive.spiritDiscovery();
  const withDiscovery = (id: DiscoveryId | undefined): Items =>
    id === undefined ? [] : [rich('wiki.req.discovery', { discovery: discoveryLink(id) })];
  return [
    { kind: 'paragraph', text: rich('wiki.start.p1') },
    {
      kind: 'list',
      items: [
        rich('wiki.start.murmur', {
          murmur: t('action.murmur'),
          amount: num(MURMUR_SAP),
          sap: resourceLink('sap'),
        }),
        rich('wiki.start.grass', {
          grass: plantLink('grass'),
          duration: realTime(PLANTS.grass.growthDays),
        }),
        rich('wiki.start.spores', { lichen: plantLink('lichen') }),
        rich('wiki.start.winter', {
          factor: num(SEASON_PRODUCTION_MULTIPLIER.sap?.winter ?? 1),
        }),
        rich('wiki.start.tooltip'),
      ],
    },
    {
      kind: 'table',
      head: [t('wiki.head.tab'), t('wiki.head.opens'), t('wiki.head.holds')],
      rows: [
        {
          cells: [
            [[t('tab.forest')]],
            [rich('wiki.req.start')],
            [rich('wiki.tab.forest.holds', { murmur: t('action.murmur') })],
          ],
        },
        {
          cells: [
            [[t('tab.mycelium')]],
            [rich('wiki.tab.mycelium.opens', { spores: resourceLink('spores') })],
            [[sectionLink('discoveries')]],
          ],
        },
        {
          cells: [
            [[t('tab.fauna')]],
            withDiscovery(fauna),
            [rich('wiki.tab.fauna.holds', { niches: sectionLink('niches') })],
          ],
        },
        {
          cells: [
            [[t('tab.adaptations')]],
            withDiscovery(adaptations),
            [[sectionLink('adaptations')]],
          ],
        },
        {
          cells: [
            [[t('tab.exchanges')]],
            [rich('wiki.req.discovery', { discovery: discoveryLink(EXCHANGES_REQUIRE) })],
            [[sectionLink('exchanges')]],
          ],
        },
        {
          cells: [[[t('tab.spirit')]], withDiscovery(spirit), [[sectionLink('spirit')]]],
        },
        {
          cells: [
            [[t('tab.territory')]],
            [rich('wiki.req.discovery', { discovery: discoveryLink(TERRITORY_REQUIRES) })],
            [[sectionLink('territory')]],
          ],
        },
        {
          cells: [
            [[t('tab.memory')]],
            withDiscovery(derive.memoryDiscovery()),
            [[sectionLink('memory')]],
          ],
        },
        {
          cells: [
            [[t('tab.fire')]],
            [rich('wiki.tab.fire.opens', { era: eraLink(FIRE_MIN_ERA) })],
            [rich('wiki.tab.fire.holds', { fire: sectionLink('fire') })],
          ],
        },
      ],
    },
  ];
}

function erasSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.eras.p1') },
    {
      kind: 'table',
      head: [t('wiki.head.era'), t('wiki.head.opensWith'), t('wiki.head.brings')],
      rows: derive.erasInGame().map((era) => {
        const opener = derive.eraOpener(era);
        const content = derive.eraContent(era);
        return {
          id: anchor('era', era),
          cells: [
            [[eraName(era)]],
            opener === undefined ? [rich('wiki.req.start')] : [[discoveryLink(opener)]],
            content.length > 0 ? links(content) : [rich('wiki.eras.later')],
          ],
        };
      }),
    },
  ];
}

function resourceEntry(id: ResourceId): Entry {
  const def = RESOURCES[id];
  const madeBy: Rich[] = [];
  if (id === 'water') {
    madeBy.push([to(t('wiki.resource.rain'), 'growth')]);
  }
  if (id === 'sap') {
    madeBy.push([to(t('action.murmur'), 'start')]);
  }
  if (id === 'minerals') {
    madeBy.push([to(t('neighbor.mountain.name'), anchor('neighbor', 'mountain'))]);
  }
  if (id === 'nitrogen') {
    madeBy.push([to(t('wiki.resource.rotting'), 'nitrogen'), ' (', resourceLink('deadwood'), ')']);
    madeBy.push([to(t('wiki.resource.droppings'), 'nitrogen')]);
    madeBy.push([to(t('neighbor.river.name'), anchor('neighbor', 'river'))]);
  }
  if (id === 'amber') {
    madeBy.push([to(t('wiki.resource.maturing'), 'memory'), ' (', resourceLink('resin'), ')']);
  }
  if (id === 'deadwood' && PLANT_IDS.some((plant) => PLANTS[plant].fallDeadwood > 0)) {
    madeBy.push([to(t('wiki.resource.fallen'), 'growth')]);
  }
  madeBy.push(...links(derive.producersOf(id)));

  const buyers = derive.buyersOf(id);
  // Discoveries are all paid in Spores: one link to their section says it best.
  const paysFor: Rich[] = [...links(buyers.filter((ref) => ref.kind !== 'discovery'))];
  if (buyers.some((ref) => ref.kind === 'discovery')) {
    paysFor.unshift([sectionLink('discoveries')]);
  }
  const callCost: Amounts = CALL_COST;
  if (callCost[id] !== undefined) {
    paysFor.push([to(t('wiki.resource.calls'), 'fauna')]);
  }
  if (BIOME_COST[id] !== undefined) {
    paysFor.push([sectionLink('territory')]);
  }

  const seasonal = SEASON_PRODUCTION_MULTIPLIER[id];
  return {
    id: anchor('resource', id),
    title: resourceName(id),
    summary: t(`wiki.resource.${id}.desc`),
    facts: [
      ...fact('wiki.fact.baseStorage', [[num(def.baseCap)]]),
      ...fact('wiki.fact.madeBy', madeBy),
      ...fact('wiki.fact.takenBy', links(derive.consumersOf(id))),
      ...fact('wiki.fact.paysFor', paysFor),
      ...fact('wiki.fact.storageFrom', links(derive.storageSourcesOf(id))),
      ...fact(
        'wiki.fact.seasons',
        seasonal === undefined
          ? []
          : SEASONS.map((season) =>
              rich('wiki.season.factor', {
                season: t(`season.${season}`),
                factor: num(seasonal[season]),
              }),
            ),
      ),
      ...fact(
        'wiki.fact.loss',
        def.decayPerDay > 0 ? [rich('wiki.resource.rots', { percent: pct(def.decayPerDay) })] : [],
      ),
    ],
  };
}

function resourcesSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.resources.p1') },
    { kind: 'entries', entries: RESOURCE_IDS.map(resourceEntry) },
  ];
}

function plantEntry(id: PlantId): Entry {
  const def = PLANTS[id];
  const produces = [...producesItems(def.produces)];
  if (def.sapBonus > 0) {
    produces.push(rich('effect.sapBonus', { percent: pct(def.sapBonus) }));
  }
  const light: Rich[] = [];
  if (def.crown > 0) {
    light.push(rich('effect.crown', { amount: num(def.crown) }));
  }
  if (def.light !== 'any') {
    light.push([to(t(def.light === 'sun' ? 'effect.sun' : 'effect.shade'), 'growth')]);
  }
  const oldAge: Rich[] = [];
  if (def.lifespanDays > 0) {
    oldAge.push(
      rich('wiki.plant.ageing', {
        min: num(Math.round((def.lifespanDays * (1 - LIFESPAN_SPREAD)) / DAYS_PER_YEAR)),
        max: num(Math.round((def.lifespanDays * (1 + LIFESPAN_SPREAD)) / DAYS_PER_YEAR)),
        duration: realTime(def.lifespanDays),
      }),
      rich('wiki.plant.falls', { years: num(def.oldAgeDays / DAYS_PER_YEAR) }),
      ...[...producesItems(def.oldProduces), ...nicheItems(def.oldNiches)].map((effect) =>
        rich('wiki.plant.whenOld', { effect }),
      ),
    );
    if (def.fallDeadwood > 0) {
      oldAge.push(
        rich('wiki.plant.fallen', {
          amount: num(def.fallDeadwood),
          resource: resourceLink('deadwood'),
        }),
      );
    }
  }
  const also: Rich[] = [];
  if (def.grazingShield > 0) {
    also.push(
      rich('wiki.plant.grazingShield', {
        percent: pct(def.grazingShield),
        threat: threatLink('overgrazing'),
      }),
    );
  }
  if (def.humusPenalty > 0) {
    also.push(
      rich('wiki.plant.acidLitter', {
        percent: pct(def.humusPenalty),
        humus: resourceLink('humus'),
        max: pct(MAX_HUMUS_PENALTY),
      }),
    );
  }
  return {
    id: anchor('plant', id),
    title: plantName(id),
    summary: t(`plant.${id}.desc`),
    facts: [
      ...fact('wiki.fact.cost', [
        ...costItems(def.cost),
        rich('wiki.plant.costGrowth', { factor: num(def.costGrowth) }),
      ]),
      ...fact('wiki.fact.available', requirementItems(def.requires)),
      ...fact('wiki.fact.growth', [
        def.growthDays > 0
          ? rich('wiki.plant.growth', {
              days: num(def.growthDays),
              duration: realTime(def.growthDays),
            })
          : rich('wiki.plant.instant'),
        ...((NITROGEN_TO_GROW[id] ?? 0) > 0
          ? [
              rich('wiki.plant.nitrogen', {
                amount: num(NITROGEN_TO_GROW[id] ?? 0),
                nitrogen: resourceLink('nitrogen'),
              }),
            ]
          : []),
      ]),
      ...fact('wiki.fact.produces', produces),
      ...fact(
        'wiki.fact.drinks',
        def.drinks > 0
          ? [rich('wiki.perSecond', { amount: num(def.drinks), resource: resourceLink('water') })]
          : [],
      ),
      ...fact('wiki.fact.storage', storageItems(def.storage)),
      ...fact('wiki.fact.niches', nicheItems(def.niches)),
      ...fact('wiki.fact.light', light),
      ...fact('wiki.fact.oldAge', oldAge),
      ...fact(
        'wiki.fact.balance',
        def.biomass > 0
          ? [rich('wiki.weight', { weight: num(def.biomass), balance: sectionLink('balance') })]
          : [],
      ),
      ...fact('wiki.fact.also', also),
    ],
  };
}

function plantsSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.plants.p1') },
    { kind: 'entries', entries: PLANT_IDS.map(plantEntry) },
  ];
}

function discoveryEntry(id: DiscoveryId): Entry {
  const def = DISCOVERIES[id];
  const unlocks: Rich[] = [...links(derive.unlockedBy(id))];
  if (def.era !== undefined) {
    unlocks.unshift(
      rich('wiki.discovery.era', { era: to(eraName(def.era), anchor('era', def.era)) }),
    );
  }
  if (def.revealsBalance === true) {
    unlocks.push(rich('wiki.discovery.balance', { balance: sectionLink('balance') }));
  }
  const effects: Rich[] = [...multiplierItems(def.storageMultiplier, def.productionMultiplier)];
  for (const resource of RESOURCE_IDS) {
    const gift = def.grants[resource];
    if (gift !== undefined) {
      effects.push(rich('effect.grants', { amount: num(gift), resource: resourceLink(resource) }));
    }
  }
  if (def.treeSeedlingNitrogen !== undefined) {
    effects.push(
      rich('wiki.discovery.treeSeedlingNitrogen', {
        percent: pct(1 - def.treeSeedlingNitrogen),
        nitrogen: resourceLink('nitrogen'),
      }),
    );
  }
  for (const resource of RESOURCE_IDS) {
    if (RESOURCE_DEFS[resource].revealedBy === id) {
      effects.push(rich('wiki.discovery.reveals', { resource: resourceLink(resource) }));
    }
  }
  return {
    id: anchor('discovery', id),
    title: discoveryName(id),
    summary: t(`discovery.${id}.desc`),
    facts: [
      ...fact('wiki.fact.cost', costItems(def.cost)),
      ...fact(
        'wiki.fact.requires',
        def.requires.length > 0
          ? def.requires.map((req) => [discoveryLink(req)])
          : [rich('wiki.req.none')],
      ),
      ...fact('wiki.fact.unlocks', unlocks),
      ...fact('wiki.fact.effects', effects),
      ...fact(
        'wiki.fact.leadsTo',
        derive.leadsTo(id).map((next) => [discoveryLink(next)]),
      ),
    ],
  };
}

function discoveriesSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.discoveries.p1', { spores: resourceLink('spores') }) },
    { kind: 'entries', entries: DISCOVERY_IDS.map(discoveryEntry) },
  ];
}

function speciesEntry(id: SpeciesId): Entry {
  const def = SPECIES[id];
  const eats = def.diet.map((food, index) =>
    'prey' in food
      ? rich('effect.hunts', { amount: num(food.perDay), prey: speciesLink(food.prey) })
      : rich(index === 0 ? 'effect.eats' : 'effect.orEats', {
          amount: num(food.perDay),
          food: resourceLink(food.resource),
        }),
  );
  const gives: Rich[] = [...producesItems(def.produces)];
  if (def.seedBonus > 0) {
    gives.push(
      rich('wiki.species.seedBonus', { percent: pct(def.seedBonus), seeds: resourceLink('seeds') }),
    );
  }
  gives.push(...nicheItems(def.makesNiches, 'wiki.species.makesNiches'));
  if (def.beetleShield > 0) {
    gives.push(
      rich('wiki.species.beetles', {
        percent: pct(def.beetleShield),
        threat: threatLink('beetles'),
      }),
    );
  }
  for (const plant of PLANT_IDS) {
    const rate = def.plantsPerDay[plant] ?? 0;
    if (rate > 0) {
      gives.push(
        rich('wiki.species.plants', {
          plant: plantLink(plant),
          years: num(1 / rate / DAYS_PER_YEAR),
        }),
      );
    }
  }
  const life: Rich[] = [
    rich('wiki.species.births', { percent: pct(def.birthsPerDay) }),
    rich('wiki.species.arrivals', { percent: pct(def.arrivalsPerDay) }),
  ];
  if (def.hibernates) {
    life.push(rich('wiki.species.hibernates'));
  }
  if (def.grazer) {
    life.push(rich('wiki.species.grazer', { threat: threatLink('overgrazing') }));
  }
  return {
    id: anchor('species', id),
    title: speciesName(id),
    summary: t(`species.${id}.desc`),
    facts: [
      ...fact('wiki.fact.niche', [[nicheLink(def.niche)]]),
      ...fact('wiki.fact.arrives', discoveriesNeeded(def.requires)),
      ...fact('wiki.fact.eats', eats),
      ...fact('wiki.fact.gives', gives),
      ...fact('wiki.fact.storage', storageItems(def.storage)),
      ...fact('wiki.fact.life', life),
      ...fact('wiki.fact.balance', [
        rich('wiki.weight', { weight: num(def.balanceWeight), balance: sectionLink('balance') }),
      ]),
    ],
  };
}

function faunaSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.fauna.p1', { niches: sectionLink('niches') }) },
    {
      kind: 'list',
      items: [
        rich('wiki.fauna.hunger', { percent: pct(STARVATION_PER_DAY) }),
        rich('wiki.fauna.leaving', { percent: pct(LEAVING_PER_DAY) }),
        rich('wiki.fauna.shrink'),
        rich('wiki.fauna.predation', { percent: pct(MAX_PREDATION_PER_DAY) }),
        rich('wiki.fauna.hibernation'),
        rich('wiki.fauna.calls', {
          cost: num(CALL_COST.songs),
          songs: resourceLink('songs'),
          count: num(CALL_INDIVIDUALS),
        }),
      ],
    },
    { kind: 'entries', entries: SPECIES_IDS.map(speciesEntry) },
  ];
}

function nichesSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.niches.p1') },
    {
      kind: 'table',
      head: [t('wiki.head.niche'), t('wiki.head.offeredBy'), t('wiki.head.species')],
      rows: NICHE_IDS.map((id) => ({
        id: anchor('niche', id),
        cells: [
          [[nicheName(id)]],
          derive
            .nicheProviders(id)
            .map((provider) =>
              rich(
                provider.ref.kind === 'species'
                  ? 'wiki.niches.made'
                  : provider.old
                    ? 'wiki.niches.old'
                    : 'wiki.niches.plant',
                { source: refLink(provider.ref), count: num(provider.count) },
              ),
            ),
          speciesIn(id).map((species) => [speciesLink(species)]),
        ],
      })),
    },
  ];
}

function adaptationEntry(id: AdaptationId): Entry {
  const def = ADAPTATIONS[id];
  const effects: Rich[] = [...multiplierItems(def.storageMultiplier, def.productionMultiplier)];
  if (def.summerDrinking !== 1) {
    effects.push(rich('effect.summerDrinking', { percent: pct(1 - def.summerDrinking) }));
  }
  if (def.winterSap !== 1) {
    effects.push(rich('effect.winterSap', { factor: num(def.winterSap) }));
  }
  if (def.frostProof) {
    effects.push(rich('wiki.adaptation.frost', { threat: threatLink('frost') }));
  }
  if (def.beetleShield > 0) {
    effects.push(
      rich('wiki.adaptation.beetles', {
        percent: pct(def.beetleShield),
        threat: threatLink('beetles'),
      }),
    );
  }
  if (def.sapPerTree > 0) {
    effects.push(rich('effect.sapPerTree', { percent: pct(def.sapPerTree) }));
  }
  if (def.callDiscount > 0) {
    effects.push(rich('effect.callDiscount', { percent: pct(def.callDiscount) }));
  }
  return {
    id: anchor('adaptation', id),
    title: adaptationName(id),
    summary: t(`adaptation.${id}.desc`),
    facts: [
      ...fact('wiki.fact.cost', costItems(def.cost)),
      ...fact('wiki.fact.requires', discoveriesNeeded(def.requires)),
      ...fact('wiki.fact.effects', effects),
    ],
  };
}

function adaptationsSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.adaptations.p1') },
    { kind: 'entries', entries: ADAPTATION_IDS.map(adaptationEntry) },
  ];
}

function ritualEntry(id: RitualId): Entry {
  const def = RITUALS[id];
  const effects: Rich[] = [];
  if (def.weather !== null) {
    effects.push(
      rich('ritual.effect.weather', { weather: weatherLink(def.weather), days: num(def.days) }),
    );
  }
  if (def.growth !== 1) {
    effects.push(rich('ritual.effect.growth', { factor: num(def.growth), days: num(def.days) }));
  }
  for (const plant of PLANT_IDS) {
    const factor = def.ageing[plant];
    if (factor !== undefined) {
      effects.push(
        rich('ritual.effect.ageing', {
          name: plantLink(plant),
          factor: num(factor),
          days: num(def.days),
        }),
      );
    }
  }
  if (def.skipDays > 0) {
    effects.push(rich('ritual.effect.skip', { days: num(def.skipDays) }));
  }
  if (def.longerSummer > 0) {
    effects.push(rich('ritual.effect.summer', { days: num(def.longerSummer) }));
  }
  const needs: Rich[] = [...discoveriesNeeded(def.requires)];
  if (def.requiresPlant !== null) {
    needs.push(rich('wiki.req.plant', { count: num(1), plant: plantLink(def.requiresPlant) }));
  }
  return {
    id: anchor('ritual', id),
    title: ritualName(id),
    summary: t(`ritual.${id}.desc`),
    facts: [
      ...fact('wiki.fact.cost', costItems(def.cost)),
      ...fact('wiki.fact.requires', needs),
      ...fact('wiki.fact.effects', effects),
    ],
  };
}

function spiritSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.spirit.p1', { glow: resourceLink('glow') }) },
    {
      kind: 'paragraph',
      text: rich('wiki.spirit.prices', {
        factor: num(RITUAL_COST_GROWTH),
        growth: sectionLink('growth'),
      }),
    },
    { kind: 'entries', entries: ritualsOf('spirit').map(ritualEntry) },
  ];
}

const ritualsOf = (tab: (typeof RITUALS)[RitualId]['tab']): RitualId[] =>
  RITUAL_IDS.filter((id) => RITUALS[id].tab === tab);

function exchangesSection(): Block[] {
  return [
    {
      kind: 'paragraph',
      text: rich('wiki.exchanges.p1', {
        discovery: discoveryLink(EXCHANGES_REQUIRE),
        seasons: MIGRATION_SEASONS.map((season) => t(`season.${season}`)).join(', '),
        days: num(MIGRATION_DAYS),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.exchanges.trust', {
        start: num(TRUST_START),
        per: num(TRUST_PER_EXCHANGE),
        max: num(TRUST_MAX),
        from: num(TRUST_BONUS_FROM),
        percent: pct(TRUST_BONUS),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.exchanges.corridor', {
        cost: costItems(CORRIDOR_COST).flatMap((item, i) => [...(i > 0 ? [', '] : []), ...item]),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.exchanges.village', {
        loss: num(VILLAGE_TRUST_LOSS_PER_YEAR),
        below: num(VILLAGE_CUTS_BELOW),
        cuts: num(VILLAGE_CUTS_PER_SEASON),
      }),
    },
    {
      kind: 'entries',
      entries: NEIGHBOR_IDS.map((id) => ({
        id: anchor('neighbor', id),
        title: t(`neighbor.${id}.name`),
        summary: t(`neighbor.${id}.desc`),
        facts: [
          ...fact('wiki.fact.wants', costItems(NEIGHBORS[id].wants)),
          ...fact('wiki.fact.gives', [[describeGift(id, NEIGHBORS[id].amount)]]),
        ],
      })),
    },
  ];
}

function territorySection(): Block[] {
  return [
    {
      kind: 'paragraph',
      text: rich('wiki.territory.p1', {
        discovery: discoveryLink(TERRITORY_REQUIRES),
        canopy: sectionLink('growth'),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.territory.cost', {
        cost: costItems(BIOME_COST).flatMap((item, i) => [...(i > 0 ? [', '] : []), ...item]),
        factor: num(BIOME_COST_GROWTH),
      }),
    },
    {
      kind: 'entries',
      entries: BIOME_IDS.map((id) => ({
        id: anchor('biome', id),
        title: t(`neighbor.${id}.name`),
        facts: [
          ...fact('wiki.fact.surface', [[`+${num(BIOMES[id].surface)}`]]),
          ...fact('wiki.fact.niches', nicheItems(BIOMES[id].niches)),
          ...fact(
            'wiki.fact.species',
            NICHE_IDS.filter((niche) => (BIOMES[id].niches[niche] ?? 0) > 0).flatMap((niche) =>
              speciesIn(niche).map((species) => [speciesLink(species)]),
            ),
          ),
        ],
      })),
    },
  ];
}

function memorySection(): Block[] {
  return [
    {
      kind: 'paragraph',
      text: rich('wiki.memory.p1', {
        discovery: discoveryLink(AMBER_REQUIRES),
        rings: resourceLink('rings'),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.memory.amber', {
        percent: pct(AMBER_MATURING_PER_DAY),
        resin: resourceLink('resin'),
        amber: resourceLink('amber'),
      }),
    },
    { kind: 'paragraph', text: rich('wiki.memory.prices', { factor: num(RITUAL_COST_GROWTH) }) },
    { kind: 'entries', entries: ritualsOf('memory').map(ritualEntry) },
  ];
}

function seasonsSection(): Block[] {
  const seasonal = RESOURCE_IDS.filter((id) => SEASON_PRODUCTION_MULTIPLIER[id] !== undefined);
  const factor = (value: number): Items => [rich('wiki.factor', { factor: num(value) })];
  return [
    {
      kind: 'paragraph',
      text: rich('wiki.seasons.p1', {
        day: formatDuration(SECONDS_PER_DAY),
        days: num(DAYS_PER_SEASON),
        season: realTime(DAYS_PER_SEASON),
        seasons: num(SEASONS.length),
        year: realTime(DAYS_PER_YEAR),
      }),
    },
    { kind: 'paragraph', text: rich('wiki.seasons.p2') },
    {
      kind: 'table',
      head: [t('wiki.head.season'), t('wiki.head.rain'), ...seasonal.map(resourceName)],
      rows: SEASONS.map((season) => ({
        cells: [
          [[t(`season.${season}`)]],
          factor(SEASON_RAIN_MULTIPLIER[season]),
          ...seasonal.map((id) => factor(SEASON_PRODUCTION_MULTIPLIER[id]?.[season] ?? 1)),
        ],
      })),
    },
    {
      kind: 'list',
      items: [
        ...GROWTH_PAUSED_SEASONS.map((season) =>
          rich('wiki.seasons.paused', { season: t(`season.${season}`) }),
        ),
        rich('wiki.seasons.mast', {
          min: num(MAST_YEARS_MIN),
          max: num(MAST_YEARS_MAX),
          factor: num(MAST_SEED_MULTIPLIER),
          seeds: resourceLink('seeds'),
        }),
        rich('wiki.seasons.offline', { duration: formatDuration(OFFLINE_MAX_SECONDS) }),
      ],
    },
  ];
}

function weatherEffects(id: WeatherKind): Items {
  const def = WEATHER[id];
  const items: Rich[] = [];
  const multiplier = (resource: ResourceId, value: number): void => {
    if (value !== 1) {
      items.push(
        rich('effect.productionMultiplier', {
          resource: resourceLink(resource),
          factor: num(value),
        }),
      );
    }
  };
  if (def.rain !== 1) {
    items.push(rich('wiki.weather.rain', { factor: num(def.rain) }));
  }
  multiplier('spores', def.spores);
  multiplier('sap', def.sap);
  if (def.drinking !== 1) {
    items.push(rich('wiki.weather.drinking', { factor: num(def.drinking) }));
  }
  if (def.nectar !== 1) {
    multiplier('nectar', def.nectar);
    items.push(
      ...derive
        .frostProofAdaptations()
        .map((a) => rich('wiki.weather.unless', { adaptation: adaptationLink(a) })),
    );
  }
  // The engine ties lightning, windfall and bark beetles (heatwave) to these weathers.
  if (def.lightning) {
    items.push(rich('wiki.weather.threat', { threat: threatLink('lightning') }));
  }
  if (def.windfall) {
    items.push(rich('wiki.weather.threat', { threat: threatLink('storm') }));
  }
  if (id === 'heatwave') {
    items.push(rich('wiki.weather.threat', { threat: threatLink('beetles') }));
  }
  if (def.notable) {
    items.push(rich('wiki.weather.announced'));
  }
  return items.length > 0 ? items : [rich('wiki.weather.none')];
}

function weatherSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.weather.p1') },
    {
      kind: 'table',
      head: [
        t('wiki.head.weather'),
        ...SEASONS.map((season) => t(`season.${season}`)),
        t('wiki.head.lasts'),
        t('wiki.head.effects'),
      ],
      rows: WEATHER_KINDS.map((id) => ({
        id: anchor('weather', id),
        cells: [
          [[t(`weather.${id}`)]],
          ...SEASONS.map((season) => {
            const chance = derive.weatherChance(id, season);
            return chance > 0 ? [rich('wiki.percent', { percent: pct(chance) })] : [];
          }),
          [
            rich('wiki.weather.days', {
              min: num(WEATHER[id].minDays),
              max: num(WEATHER[id].maxDays),
            }),
          ],
          weatherEffects(id),
        ],
      })),
    },
  ];
}

function windfallsSection(): Block[] {
  return [
    {
      kind: 'paragraph',
      text: rich('wiki.windfalls.p1', {
        wait: realTime(WINDFALL_DAYS),
        chance: t('wiki.percent', { percent: pct(WINDFALL_CHANCE_PER_DAY) }),
        every: realTime(1 / WINDFALL_CHANCE_PER_DAY),
      }),
    },
    { kind: 'paragraph', text: rich('wiki.windfalls.p2') },
    ...WINDFALL_KINDS.flatMap((id): Block[] => {
      const weather = WINDFALLS[id].weather;
      return weather === undefined
        ? []
        : [
            {
              kind: 'paragraph',
              text: rich('wiki.windfalls.weather', {
                weather: weatherLink(weather.kind),
                chance: t('wiki.percent', { percent: pct(weather.chancePerDay) }),
                name: t(`windfall.${id}.name`),
                missed: pct(WINDFALLS[id].missedShare),
              }),
            },
          ];
    }),
    {
      kind: 'table',
      head: [t('wiki.head.windfall'), t('wiki.head.gives')],
      rows: WINDFALL_KINDS.map((id) => ({
        id: anchor('windfall', id),
        cells: [
          [[t(`windfall.${id}.name`)]],
          [
            rich('wiki.windfalls.gives', {
              percent: pct(WINDFALLS[id].storageShare),
              resource: resourceLink(WINDFALLS[id].resource),
            }),
            ...(WINDFALLS[id].missedShare > 0
              ? [rich('wiki.windfalls.missed', { percent: pct(WINDFALLS[id].missedShare) })]
              : []),
          ],
        ],
      })),
    },
  ];
}

/** Links in a list: "a, b, c", or "a, b or c" when `last` is the word before the last one. */
function joined(items: readonly Link[], last?: MessageKey): Rich {
  return items.flatMap((item, i) =>
    i === 0 ? [item] : [i === items.length - 1 && last !== undefined ? t(last) : ', ', item],
  );
}

function nitrogenSection(): Block[] {
  const decomposers = joined([
    ...DECOMPOSER_PLANTS.map(plantLink),
    ...DECOMPOSER_SPECIES.map(speciesLink),
  ]);
  return [
    {
      kind: 'paragraph',
      text: rich('wiki.nitrogen.p1', {
        nitrogen: resourceLink('nitrogen'),
        fixers: joined(NITROGEN_FIXERS.map(plantLink)),
      }),
    },
    ...(RESOURCE_DEFS.nitrogen.revealedBy === undefined
      ? []
      : [
          {
            kind: 'paragraph',
            text: rich('wiki.nitrogen.reveal', {
              discovery: discoveryLink(RESOURCE_DEFS.nitrogen.revealedBy),
            }),
          } satisfies Block,
        ]),
    { kind: 'paragraph', text: rich('wiki.nitrogen.fixers') },
    {
      kind: 'paragraph',
      text: rich('wiki.nitrogen.decomposers', {
        decomposers,
        deadwood: resourceLink('deadwood'),
        amount: num(DEADWOOD_NITROGEN),
        drought: threatLink('drought'),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.nitrogen.growth', {
        starved: pct(NITROGEN_STARVED_GROWTH),
        rest: pct(1 - NITROGEN_STARVED_GROWTH),
      }),
    },
    ...DISCOVERY_IDS.filter((id) => DISCOVERIES[id].treeSeedlingNitrogen !== undefined).map(
      (id): Block => ({
        kind: 'paragraph',
        text: rich('wiki.nitrogen.mycorrhizae', {
          discovery: discoveryLink(id),
          percent: pct(1 - (DISCOVERIES[id].treeSeedlingNitrogen ?? 1)),
        }),
      }),
    ),
    {
      kind: 'paragraph',
      text: rich('wiki.nitrogen.leaching', {
        weathers: joined(LEACHING_WEATHER.map(weatherLink), 'wiki.list.or'),
        percent: pct(NITROGEN_LEACHING),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.nitrogen.droppings', {
        storm: to(t('windfall.fertileStorm.name'), anchor('windfall', 'fertileStorm')),
        amount: num(DROPPINGS_NITROGEN * DAYS_PER_YEAR * SECONDS_PER_DAY),
        river: to(t('neighbor.river.name'), anchor('neighbor', 'river')),
      }),
    },
  ];
}

function growthSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.growth.stages', { percent: pct(YOUNG_PRODUCTION) }) },
    { kind: 'paragraph', text: rich('wiki.growth.trees', { deadwood: resourceLink('deadwood') }) },
    {
      kind: 'paragraph',
      text: rich('wiki.growth.water', {
        amount: num(BASE_RAIN_PER_SECOND),
        water: resourceLink('water'),
        drought: threatLink('drought'),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.growth.canopy', { surface: num(LAND_SURFACE), max: pct(MAX_CANOPY) }),
    },
    {
      kind: 'formula',
      text: t('wiki.growth.formula', { surface: num(LAND_SURFACE), max: pct(MAX_CANOPY) }),
    },
    {
      kind: 'table',
      head: [t('wiki.head.light'), t('wiki.head.production'), t('wiki.head.plants')],
      rows: [
        {
          cells: [
            [[t('wiki.growth.sun')]],
            [rich('wiki.growth.sunFactor')],
            derive.plantsWithLight('sun').map((id) => [plantLink(id)]),
          ],
        },
        {
          cells: [
            [[t('wiki.growth.shade')]],
            [rich('wiki.growth.shadeFactor', { base: num(SHADE_BASE) })],
            derive.plantsWithLight('shade').map((id) => [plantLink(id)]),
          ],
        },
      ],
    },
    { kind: 'paragraph', text: rich('wiki.growth.tradeoff') },
  ];
}

function balanceSection(): Block[] {
  const discovery = derive.balanceDiscovery();
  return [
    { kind: 'paragraph', text: rich('wiki.balance.p1') },
    {
      kind: 'paragraph',
      text: rich('wiki.balance.p2', {
        discovery: discovery === undefined ? '' : discoveryLink(discovery),
        percent: pct(BALANCE_BONUS_PER_POINT),
      }),
    },
    { kind: 'paragraph', text: rich('wiki.balance.p3') },
    { kind: 'formula', text: t('wiki.balance.formula', { bonus: num(BALANCE_BONUS_PER_POINT) }) },
    { kind: 'paragraph', text: rich('wiki.balance.tip') },
  ];
}

function weatherDays(test: (def: (typeof WEATHER)[WeatherKind]) => boolean): Items {
  return derive
    .weatherWith((kind) => test(WEATHER[kind]))
    .map((kind) => rich('wiki.threat.weatherDays', { weather: weatherLink(kind) }));
}

function shieldItems(shields: readonly derive.Shield[]): Items {
  return shields.map((shield) =>
    rich(shield.ref.kind === 'adaptation' ? 'wiki.threat.shield' : 'wiki.threat.shieldEach', {
      name: refLink(shield.ref),
      percent: pct(shield.share),
    }),
  );
}

function threatFacts(id: ThreatId): Fact[] {
  switch (id) {
    case 'drought':
      return [
        ...fact('wiki.fact.when', [
          rich('wiki.threat.drought.when', {
            water: resourceLink('water'),
            percent: pct(DROUGHT_WATER_SHARE),
          }),
        ]),
        ...fact('wiki.fact.effect', [
          rich('wiki.threat.drought.effect', {
            factor: num(DROUGHT_PRODUCTION),
            percent: pct(DROUGHT_SEEDLING_DEATH_PER_DAY),
          }),
        ]),
        ...fact('wiki.fact.counter', links(derive.waterKeepers())),
      ];
    case 'storm':
      return [
        ...fact(
          'wiki.fact.when',
          weatherDays((def) => def.windfall),
        ),
        ...fact('wiki.fact.effect', [
          rich('wiki.threat.storm.effect', {
            old: pct(STORM_FALL_OLD_PER_DAY),
            adult: pct(STORM_FALL_ADULT_PER_DAY),
          }),
        ]),
        ...fact('wiki.fact.counter', [rich('wiki.threat.storm.counter')]),
        ...fact('wiki.fact.upside', [
          rich('wiki.threat.storm.upside', { deadwood: resourceLink('deadwood') }),
        ]),
      ];
    case 'beetles':
      return [
        ...fact('wiki.fact.when', [
          rich('wiki.threat.beetles.when', {
            count: num(BEETLE_MIN_PINES),
            pine: plantLink('pine'),
            percent: pct(BEETLE_PINE_SHARE),
            drought: threatLink('drought'),
            heatwave: weatherLink('heatwave'),
          }),
        ]),
        ...fact('wiki.fact.effect', [
          rich('wiki.threat.beetles.warning', { days: num(BEETLE_RISK_DAYS) }),
          rich('wiki.threat.beetles.deaths', { percent: pct(BEETLE_DEATH_PER_DAY) }),
          rich('wiki.threat.beetles.end', { days: num(BEETLE_CALM_DAYS) }),
        ]),
        ...fact('wiki.fact.counter', [
          ...shieldItems(derive.beetleShields()),
          rich('wiki.threat.beetles.max', { percent: pct(BEETLE_MAX_SHIELD) }),
          rich('wiki.threat.beetles.mix'),
        ]),
        ...fact('wiki.fact.upside', [[resourceLink('deadwood')]]),
      ];
    case 'lightning':
      return [
        ...fact(
          'wiki.fact.when',
          weatherDays((def) => def.lightning),
        ),
        ...fact('wiki.fact.effect', [
          rich('wiki.threat.lightning.effect', {
            percent: pct(LIGHTNING_CHANCE_PER_DAY),
            max: num(LIGHTNING_MAX_BURNED),
            spared: num(LIGHTNING_SPARED),
          }),
        ]),
        ...fact('wiki.fact.counter', [
          rich('wiki.threat.lightning.counter', {
            pond: plantLink('pond'),
            percent: pct(LIGHTNING_POND_SHIELD),
            max: pct(LIGHTNING_MAX_SHIELD),
          }),
        ]),
      ];
    case 'overgrazing':
      return [
        ...fact('wiki.fact.when', [
          rich('wiki.threat.overgrazing.when', {
            percent: pct(OVERGRAZING_THRESHOLD),
            niche: nicheLink('grassland'),
          }),
          ...derive.grazers().map((grazer) => [speciesLink(grazer)]),
        ]),
        ...fact('wiki.fact.effect', [
          rich('wiki.threat.overgrazing.effect', { factor: num(1 - OVERGRAZING_MAX_SLOWDOWN) }),
        ]),
        ...fact('wiki.fact.counter', [
          ...shieldItems(derive.grazingShields()),
          ...derive
            .predatorsOf(derive.grazers())
            .map((predator) => rich('wiki.threat.predator', { name: speciesLink(predator) })),
        ]),
      ];
    case 'saturation':
      return [
        ...fact('wiki.fact.when', [
          rich('wiki.threat.saturation.when', {
            nitrogen: resourceLink('nitrogen'),
            percent: pct(SATURATION_SHARE),
          }),
        ]),
        ...fact('wiki.fact.effect', [
          rich('wiki.threat.saturation.effect', {
            plants: joined(SATURATION_SENSITIVE.map(plantLink), 'wiki.list.and'),
            factor: num(SATURATION_PRODUCTION),
          }),
          rich('wiki.threat.saturation.warning', { percent: pct(SATURATION_WARNING_SHARE) }),
        ]),
        ...fact('wiki.fact.counter', [
          rich('wiki.threat.saturation.counter', { nitrogen: sectionLink('nitrogen') }),
        ]),
      ];
    case 'pests':
      return [
        ...fact('wiki.fact.when', [
          rich('wiki.threat.pests.when', {
            insects: resourceLink('insects'),
            percent: pct(PEST_THRESHOLD),
          }),
        ]),
        ...fact('wiki.fact.effect', [
          rich('wiki.threat.pests.effect', {
            sap: resourceLink('sap'),
            percent: pct(PEST_MAX_SAP_LOSS),
          }),
        ]),
        ...fact('wiki.fact.counter', links(derive.consumersOf('insects'))),
      ];
    case 'frost':
      return [
        ...fact(
          'wiki.fact.when',
          weatherDays((def) => def.nectar < 1),
        ),
        ...fact(
          'wiki.fact.effect',
          derive
            .weatherWith((kind) => WEATHER[kind].nectar < 1)
            .map((kind) =>
              rich('effect.productionMultiplier', {
                resource: resourceLink('nectar'),
                factor: num(WEATHER[kind].nectar),
              }),
            ),
        ),
        ...fact(
          'wiki.fact.counter',
          derive.frostProofAdaptations().map((a) => [adaptationLink(a)]),
        ),
      ];
  }
}

function threatsSection(): Block[] {
  return [
    { kind: 'paragraph', text: rich('wiki.threats.p1') },
    {
      kind: 'entries',
      entries: THREAT_IDS.map((id) => ({
        id: anchor('threat', id),
        title: t(`wiki.threat.${id}.name`),
        facts: threatFacts(id),
      })),
    },
  ];
}

function fireSection(): Block[] {
  const doublers = DISCOVERY_IDS.filter((id) => (DISCOVERIES[id].ashMultiplier ?? 1) !== 1);
  const living = PLANT_IDS.filter((id) => PLANTS[id].biomass > 0).sort(
    (a, b) => PLANTS[a].biomass - PLANTS[b].biomass,
  );
  return [
    { kind: 'paragraph', text: rich('wiki.fire.p1', { era: eraLink(FIRE_MIN_ERA) }) },
    {
      kind: 'paragraph',
      text: rich('wiki.fire.ash', {
        bonus: pct(ASH_PRODUCTION_BONUS),
        boosters: doublers.flatMap((id, i) => [
          ...(i > 0 ? [', '] : []),
          discoveryLink(id),
          ` ×${num(DISCOVERIES[id].ashMultiplier ?? 1)}`,
        ]),
      }),
    },
    {
      kind: 'formula',
      text: t('wiki.fire.ashFormula', {
        threshold: num(ASH_BIOMASS_THRESHOLD),
        per: num(ASH_BIOMASS_PER_POINT),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.fire.ageing', {
        bonus: pct(ASH_AGEING_PER_POINT),
        trees: ASH_AGEING_PLANTS.flatMap((id, i) => [...(i > 0 ? [', '] : []), plantLink(id)]),
      }),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.fire.seeds', { threshold: num(DORMANT_SPECIES_THRESHOLD) }),
    },
    { kind: 'paragraph', text: rich('wiki.fire.kept') },
    {
      kind: 'table',
      head: [t('wiki.head.plantation'), t('wiki.head.biomass')],
      rows: living.map((id) => ({
        cells: [[[plantLink(id)]], [[num(PLANTS[id].biomass)]]],
      })),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.fire.bank', { bonus: num(DORMANT_SEED_BONUS * 100) }),
    },
    {
      kind: 'entries',
      entries: PERK_IDS.map((id) => ({
        id: anchor('perk', id),
        title: t(`perk.${id}.name`),
        summary: describePerk(id),
        facts: [
          ...fact('wiki.fact.cost', [[t('bank.cost', { cost: num(PERKS[id].cost) })]]),
          ...fact('wiki.fact.levels', [[num(PERKS[id].maxLevel)]]),
        ],
      })),
    },
    {
      kind: 'paragraph',
      text: rich('wiki.fire.trials', {
        perk: to(t('perk.controlledFires.name'), anchor('perk', 'controlledFires')),
        era: eraLink(TRIAL_GOAL_ERA),
        seeds: num(TRIAL_DORMANT_SEEDS),
        ash: pct(TRIAL_ASH_SHARE),
      }),
    },
    {
      kind: 'entries',
      entries: TRIAL_IDS.map((id) => ({
        id: anchor('trial', id),
        title: t(`trial.${id}.name`),
        facts: [
          ...fact('wiki.fact.constraint', [[describeTrialConstraint(id)]]),
          ...fact('wiki.fact.reward', [[describeTrialReward(id)]]),
        ],
      })),
    },
  ];
}

const BUILDERS: Readonly<Record<SectionId, () => Block[]>> = {
  start: startSection,
  eras: erasSection,
  resources: resourcesSection,
  plants: plantsSection,
  discoveries: discoveriesSection,
  fauna: faunaSection,
  niches: nichesSection,
  adaptations: adaptationsSection,
  exchanges: exchangesSection,
  spirit: spiritSection,
  memory: memorySection,
  territory: territorySection,
  seasons: seasonsSection,
  weather: weatherSection,
  windfalls: windfallsSection,
  growth: growthSection,
  nitrogen: nitrogenSection,
  balance: balanceSection,
  threats: threatsSection,
  fire: fireSection,
};

/** The whole wiki in the current language. */
export function buildWiki(version: string): Wiki {
  return {
    title: t('wiki.title'),
    intro: t('wiki.intro', { version }),
    sections: SECTION_IDS.map((id) => ({
      id,
      title: t(`wiki.section.${id}`),
      blocks: BUILDERS[id](),
    })),
  };
}
