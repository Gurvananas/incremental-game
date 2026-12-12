import { ADAPTATIONS, type AdaptationId } from '../data/adaptations';
import { DISCOVERIES, type DiscoveryId } from '../data/discoveries';
import { NICHE_IDS, type NicheId } from '../data/niches';
import { PLANTS, PLANT_IDS, type PlantId } from '../data/plants';
import { NITROGEN_TO_GROW } from '../data/nitrogen';
import { RESOURCE_DEFS, RESOURCE_IDS, type ResourceId } from '../data/resources';
import { SPECIES, SPECIES_IDS, type SpeciesId } from '../data/species';
import {
  DEEP_ROOTS_STORAGE,
  FERTILE_SOIL_AGEING_ASH,
  FERTILE_SOIL_HUMUS,
  FERTILE_SOIL_LICHENS,
  LICHEN_MEMORY_DISCOVERIES,
  PYROPHYTIC_PINES_SHARE,
  SOIL_BANK_PLANT,
  SOIL_BANK_SEEDLINGS,
  SOIL_BANK_SHARE,
  WINGED_SEEDS_GROWTH,
  ANCESTRAL_SONG_BONUS,
  EARLY_SPIRIT_DISCOVERY,
  EARLY_SPIRIT_ERA,
  type PerkId,
} from '../data/prestige';
import { RITUALS, RITUAL_IDS, type RitualId } from '../data/spirit';
import {
  NEIGHBORS,
  NEST_BOXES_MAX,
  SILT_MAX,
  SILT_STORAGE,
  type NeighborId,
} from '../data/exchanges';
import { DAYS_PER_YEAR } from '../data/time';
import { TRIALS, type TrialId } from '../data/trials';
import type { RateSource } from '../engine/production';
import { getLocale, t } from '../i18n';
import { formatNumber, formatPercent, roman } from './format';

/** Player-facing descriptions built from the game data, so texts never drift from numbers. */

function amount(value: number): string {
  return formatNumber(value, { locale: getLocale() });
}

function percent(ratio: number): string {
  return formatPercent(ratio, { locale: getLocale() });
}

export function resourceName(id: ResourceId): string {
  return t(`resource.${id}`);
}

export function plantName(id: PlantId): string {
  return t(`plant.${id}.name`);
}

export function speciesName(id: SpeciesId): string {
  return t(`species.${id}.name`);
}

export function nicheName(id: NicheId): string {
  return t(`niche.${id}`);
}

export function discoveryName(id: DiscoveryId): string {
  return t(`discovery.${id}.name`);
}

export function ritualName(id: RitualId): string {
  return t(`ritual.${id}.name`);
}

/** What a ritual does, with its numbers read from the data. */
export function describeRitualEffects(id: RitualId): string[] {
  const def = RITUALS[id];
  const lines: string[] = [];
  if (def.weather !== null) {
    lines.push(
      t('ritual.effect.weather', { weather: t(`weather.${def.weather}`), days: amount(def.days) }),
    );
  }
  if (def.growth !== 1) {
    lines.push(t('ritual.effect.growth', { factor: amount(def.growth), days: amount(def.days) }));
  }
  for (const plant of PLANT_IDS) {
    const factor = def.ageing[plant];
    if (factor !== undefined) {
      lines.push(
        t('ritual.effect.ageing', {
          name: plantName(plant),
          factor: amount(factor),
          days: amount(def.days),
        }),
      );
    }
  }
  if (def.skipDays > 0) {
    lines.push(t('ritual.effect.skip', { days: amount(def.skipDays) }));
  }
  if (def.longerSummer > 0) {
    lines.push(t('ritual.effect.summer', { days: amount(def.longerSummer) }));
  }
  return lines;
}

export function adaptationName(id: AdaptationId): string {
  return t(`adaptation.${id}.name`);
}

function nicheLines(niches: Partial<Record<(typeof NICHE_IDS)[number], number>>): string[] {
  return NICHE_IDS.flatMap((niche) => {
    const count = niches[niche];
    return count === undefined
      ? []
      : [t('effect.niches', { count: amount(count), niche: nicheName(niche) })];
  });
}

export function isPlantSource(source: RateSource): source is PlantId {
  return (PLANT_IDS as readonly string[]).includes(source);
}

export function isSpeciesSource(source: RateSource): source is SpeciesId {
  return (SPECIES_IDS as readonly string[]).includes(source);
}

function producesLines(
  produces: Partial<Record<ResourceId, number>>,
  hidden: readonly ResourceId[] = [],
): string[] {
  return RESOURCE_IDS.flatMap((resource) => {
    const value = produces[resource];
    return value === undefined || hidden.includes(resource)
      ? []
      : [t('effect.produces', { amount: amount(value), resource: resourceName(resource) })];
  });
}

function storageLines(
  storage: Partial<Record<ResourceId, number>>,
  hidden: readonly ResourceId[] = [],
): string[] {
  return RESOURCE_IDS.flatMap((resource) => {
    const value = storage[resource];
    return value === undefined || hidden.includes(resource)
      ? []
      : [t('effect.storage', { amount: amount(value), resource: resourceName(resource) })];
  });
}

/** What a plant does; `hidden` lists the resources not revealed yet. */
export function describePlantEffects(id: PlantId, hidden: readonly ResourceId[] = []): string[] {
  const def = PLANTS[id];
  const lines = producesLines(def.produces, hidden);
  if (def.sapBonus > 0) {
    lines.push(t('effect.sapBonus', { percent: percent(def.sapBonus) }));
  }
  if (def.drinks > 0) {
    lines.push(t('effect.drinks', { amount: amount(def.drinks), resource: resourceName('water') }));
  }
  lines.push(...storageLines(def.storage, hidden));
  lines.push(...nicheLines(def.niches));
  if (def.grazingShield > 0) {
    lines.push(t('effect.grazingShield'));
  }
  if (def.fromOld !== null) {
    lines.push(t('effect.fromOld', { name: plantName(def.fromOld) }));
  }
  if (def.treeBonus > 0) {
    lines.push(t('effect.treeBonus', { percent: percent(def.treeBonus) }));
  }
  for (const resource of RESOURCE_IDS) {
    const boost = def.boosts[resource];
    if (boost !== undefined) {
      lines.push(t('effect.boosts', { percent: percent(boost), resource: resourceName(resource) }));
    }
  }
  if (def.crown > 0) {
    lines.push(t('effect.crown', { amount: amount(def.crown) }));
  }
  if (def.light === 'sun') {
    lines.push(t('effect.sun'));
  } else if (def.light === 'shade') {
    lines.push(t('effect.shade'));
  }
  if (def.growthDays > 0) {
    lines.push(t('effect.growth', { days: def.growthDays }));
  }
  const nitrogen = NITROGEN_TO_GROW[id] ?? 0;
  if (nitrogen > 0 && !hidden.includes('nitrogen')) {
    lines.push(t('effect.nitrogenToGrow', { amount: amount(nitrogen) }));
  }
  if (def.lifespanDays > 0) {
    lines.push(t('effect.lifespan', { years: Math.round(def.lifespanDays / DAYS_PER_YEAR) }));
  }
  return lines;
}

export function describeSpeciesEffects(id: SpeciesId): string[] {
  const def = SPECIES[id];
  const lines: string[] = [];
  def.diet.forEach((food, index) => {
    if ('prey' in food) {
      lines.push(t('effect.hunts', { amount: amount(food.perDay), prey: speciesName(food.prey) }));
    } else {
      const key = index === 0 ? 'effect.eats' : 'effect.orEats';
      lines.push(t(key, { amount: amount(food.perDay), food: resourceName(food.resource) }));
    }
  });
  lines.push(...producesLines(def.produces));
  if (def.seedBonus > 0) {
    lines.push(t('effect.seedBonus', { percent: percent(def.seedBonus) }));
  }
  lines.push(...storageLines(def.storage));
  lines.push(...nicheLines(def.makesNiches));
  if (def.beetleShield > 0) {
    lines.push(t('effect.beetleShield'));
  }
  if (def.grazingShield > 0) {
    lines.push(t('effect.grazingShield'));
  }
  if (def.keepsClearings) {
    lines.push(t('effect.keepsClearings'));
  }
  if (def.activeSeason !== null) {
    lines.push(t('effect.activeSeason', { season: t(`season.${def.activeSeason}`) }));
  }
  for (const plant of PLANT_IDS) {
    if ((def.plantsPerDay[plant] ?? 0) > 0) {
      lines.push(t('effect.plantsSeedlings', { name: plantName(plant) }));
    }
  }
  if (def.hibernates) {
    lines.push(t('effect.hibernates'));
  }
  return lines;
}

export function describeDiscoveryEffects(id: DiscoveryId): string[] {
  const def = DISCOVERIES[id];
  const lines: string[] = [];
  for (const plant of PLANT_IDS) {
    if (PLANTS[plant].requires.discoveries?.includes(id)) {
      lines.push(t('effect.unlocks', { name: plantName(plant) }));
    }
  }
  for (const species of SPECIES_IDS) {
    if (SPECIES[species].requires.includes(id)) {
      lines.push(t('effect.attracts', { name: speciesName(species) }));
    }
  }
  for (const ritual of RITUAL_IDS) {
    if (RITUALS[ritual].requires.includes(id)) {
      lines.push(t('effect.ritual', { name: ritualName(ritual) }));
    }
  }
  for (const resource of RESOURCE_IDS) {
    const factor = def.storageMultiplier[resource];
    if (factor !== undefined) {
      lines.push(
        t('effect.storageMultiplier', { resource: resourceName(resource), factor: amount(factor) }),
      );
    }
    const boost = def.productionMultiplier[resource];
    if (boost !== undefined) {
      lines.push(
        t('effect.productionMultiplier', {
          resource: resourceName(resource),
          factor: amount(boost),
        }),
      );
    }
    const gift = def.grants[resource];
    if (gift !== undefined) {
      lines.push(t('effect.grants', { amount: amount(gift), resource: resourceName(resource) }));
    }
  }
  if (def.revealsBalance === true) {
    lines.push(t('effect.balance'));
  }
  if (def.ashMultiplier !== undefined) {
    lines.push(t('effect.ashMultiplier', { factor: amount(def.ashMultiplier) }));
  }
  if (def.treeSeedlingNitrogen !== undefined) {
    lines.push(
      t('effect.treeSeedlingNitrogen', { percent: percent(1 - def.treeSeedlingNitrogen) }),
    );
  }
  for (const resource of RESOURCE_IDS) {
    if (RESOURCE_DEFS[resource].revealedBy === id) {
      lines.push(t('effect.reveals', { resource: resourceName(resource) }));
    }
  }
  if (def.era !== undefined) {
    lines.push(t('effect.era', { numeral: roman(def.era) }));
  }
  return lines;
}

export function describeAdaptationEffects(id: AdaptationId): string[] {
  const def = ADAPTATIONS[id];
  const lines: string[] = [];
  for (const resource of RESOURCE_IDS) {
    const storage = def.storageMultiplier[resource];
    if (storage !== undefined) {
      lines.push(
        t('effect.storageMultiplier', {
          resource: resourceName(resource),
          factor: amount(storage),
        }),
      );
    }
    const boost = def.productionMultiplier[resource];
    if (boost !== undefined) {
      lines.push(
        t('effect.productionMultiplier', {
          resource: resourceName(resource),
          factor: amount(boost),
        }),
      );
    }
  }
  if (def.summerDrinking !== 1) {
    lines.push(t('effect.summerDrinking', { percent: percent(1 - def.summerDrinking) }));
  }
  if (def.winterSap !== 1) {
    lines.push(t('effect.winterSap', { factor: amount(def.winterSap) }));
  }
  if (def.frostProof) {
    lines.push(t('effect.frostProof'));
  }
  if (def.beetleShield > 0) {
    lines.push(t('effect.beetleShield'));
  }
  if (def.sapPerTree > 0) {
    lines.push(t('effect.sapPerTree', { percent: percent(def.sapPerTree) }));
  }
  if (def.callDiscount > 0) {
    lines.push(t('effect.callDiscount', { percent: percent(def.callDiscount) }));
  }
  if (def.planting !== 1) {
    lines.push(t('effect.planting', { factor: amount(def.planting) }));
  }
  return lines;
}

/** What a seed bank advantage does, with its numbers read from the data. */
export function describePerk(id: PerkId): string {
  switch (id) {
    case 'fertileSoil':
      return t('perk.fertileSoil.desc', {
        humus: amount(FERTILE_SOIL_HUMUS),
        lichens: amount(FERTILE_SOIL_LICHENS),
        ash: amount(FERTILE_SOIL_AGEING_ASH),
      });
    case 'deepRoots':
      return t('perk.deepRoots.desc', { percent: percent(DEEP_ROOTS_STORAGE) });
    case 'wingedSeeds':
      return t('perk.wingedSeeds.desc', { factor: amount(WINGED_SEEDS_GROWTH) });
    case 'soilBank':
      return t('perk.soilBank.desc', {
        percent: percent(SOIL_BANK_SHARE),
        count: amount(SOIL_BANK_SEEDLINGS),
        name: plantName(SOIL_BANK_PLANT),
      });
    case 'lichenMemory':
      return t('perk.lichenMemory.desc', { count: amount(LICHEN_MEMORY_DISCOVERIES) });
    case 'pyrophyticPines':
      return t('perk.pyrophyticPines.desc', { percent: percent(PYROPHYTIC_PINES_SHARE) });
    case 'ancestralSong':
      return t('perk.ancestralSong.desc', { percent: percent(ANCESTRAL_SONG_BONUS) });
    case 'earlySpirit':
      return t('perk.earlySpirit.desc', {
        discovery: discoveryName(EARLY_SPIRIT_DISCOVERY),
        numeral: roman(EARLY_SPIRIT_ERA),
      });
    case 'controlledFires':
      return t('perk.controlledFires.desc');
  }
}

/** A trial's constraint, numbers and names from the data. */
export function describeTrialConstraint(id: TrialId): string {
  const def = TRIALS[id];
  const parts: string[] = [];
  if (def.water !== 1) {
    parts.push(t('trial.water', { factor: amount(def.water) }));
  }
  if (def.humus !== 1) {
    parts.push(t('trial.humus', { factor: amount(def.humus) }));
  }
  if (def.nitrogen !== 1) {
    parts.push(t('trial.nitrogen', { factor: amount(def.nitrogen) }));
  }
  if (def.banned.length > 0) {
    parts.push(t('trial.banned', { names: def.banned.map(speciesName).join(', ') }));
  }
  if (def.singleTree) {
    parts.push(t('trial.singleTree'));
  }
  if (def.wildGrazers) {
    parts.push(t('trial.wildGrazers'));
  }
  return parts.join(' · ');
}

/** A trial's permanent reward. */
export function describeTrialReward(id: TrialId): string {
  const reward = TRIALS[id].reward;
  switch (reward.kind) {
    case 'plant':
      return t('trial.reward.plant', {
        name: plantName(reward.plant),
        resource: resourceName(reward.resource),
        percent: percent(reward.factor - 1),
      });
    case 'species':
      return t('trial.reward.species', {
        name: speciesName(reward.species),
        percent: percent(reward.factor - 1),
      });
    case 'beetles':
      return t('trial.reward.beetles', { percent: percent(1 - reward.factor) });
    case 'overgrazing':
      return t('trial.reward.overgrazing', { percent: percent(1 - reward.factor) });
  }
}

/** What one exchange with this neighbour gives, numbers from the data. */
export function describeGift(id: NeighborId, gift: number): string {
  switch (NEIGHBORS[id].gives) {
    case 'nitrogen':
      return t('exchange.gift.nitrogen', { amount: amount(gift) });
    case 'silt':
      return t('exchange.gift.silt', {
        amount: amount(gift),
        percent: percent(SILT_STORAGE),
        max: amount(SILT_MAX),
      });
    case 'minerals':
      return t('exchange.gift.minerals', { amount: amount(gift) });
    case 'nestBoxes':
      return t('exchange.gift.nestBoxes', { amount: amount(gift), max: amount(NEST_BOXES_MAX) });
  }
}
