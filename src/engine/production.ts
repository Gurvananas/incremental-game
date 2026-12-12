import { ADAPTATIONS } from '../data/adaptations';
import {
  BASE_RAIN_PER_SECOND,
  GROWTH_PAUSED_SEASONS,
  SEASON_PRODUCTION_MULTIPLIER,
  SEASON_RAIN_MULTIPLIER,
} from '../data/climate';
import { DISCOVERIES } from '../data/discoveries';
import {
  BALANCE_BONUS_PER_POINT,
  MAX_PREDATION_PER_DAY,
  OVERGRAZING_MAX_SLOWDOWN,
  OVERGRAZING_THRESHOLD,
  PEST_MAX_SAP_LOSS,
  PEST_THRESHOLD,
} from '../data/ecology';
import { MAX_HUMUS_PENALTY, SHADE_BASE, YOUNG_PRODUCTION } from '../data/forest';
import {
  DEADWOOD_NITROGEN,
  DECOMPOSER_PLANTS,
  DECOMPOSER_SPECIES,
  DROPPINGS_NITROGEN,
  NITROGEN_FIXERS,
  NITROGEN_STARVED_GROWTH,
  NITROGEN_TO_GROW,
  SATURATION_PRODUCTION,
  SATURATION_SENSITIVE,
  SATURATION_SHARE,
} from '../data/nitrogen';
import {
  ANCESTRAL_SONG_BONUS,
  ASH_PRODUCTION_BONUS,
  DEEP_ROOTS_STORAGE,
  DORMANT_SEED_BONUS,
  WINGED_SEEDS_GROWTH,
} from '../data/prestige';
import { PLANTS, PLANT_IDS, type PlantDef, type PlantId } from '../data/plants';
import { RESOURCE_IDS, RESOURCES, type ResourceId } from '../data/resources';
import { SPECIES, SPECIES_IDS, type Food, type SpeciesId } from '../data/species';
import { DROUGHT_PRODUCTION, DROUGHT_WATER_SHARE } from '../data/threats';
import { SECONDS_PER_DAY, type Season } from '../data/time';
import { MAST_SEED_MULTIPLIER, WEATHER } from '../data/weather';
import { AMBER_MATURING_PER_DAY, AMBER_REQUIRES } from '../data/memory';
import { getDate } from './calendar';
import { adultTrees, getCanopy, isTree, youngCounts } from './forest';
import { siltStorage } from './exchanges';
import { capacityFrom, getNiches } from './habitat';
import { ritualGrowth } from './spirit';
import type { GameState } from './state';
import { hasDiscovery, isBalanceActive, isResourceRevealed } from './unlocks';
import {
  activeAsh,
  currentTrial,
  plantRewardFactor,
  rewardFactor,
  speciesRewardFactor,
} from './trials';

export type PerResource = Record<ResourceId, number>;
export type PerSpecies<T> = Record<SpeciesId, T>;

/** Who produces or consumes a resource, for the breakdown shown to the player. */
export type RateSource =
  'rain' | 'decay' | 'maturing' | 'rotting' | 'droppings' | 'seedlings' | PlantId | SpeciesId;

/** One line of a resource's breakdown. */
export interface RateLine {
  readonly source: RateSource;
  /** Plantations or individuals behind this line. */
  readonly count: number;
  /** Per real second; negative for consumption. */
  readonly amount: number;
}

/** The multipliers behind the numbers, shown to the player. */
export interface Modifiers {
  /** Seasonal multiplier on Sap (dormant buds and weather included). */
  readonly sapSeason: number;
  /** Nitrogen and tree bonus on Sap (1 = none). */
  readonly sapBonus: number;
  /** Share of the water demand that is met (1 = no shortage). */
  readonly waterSupply: number;
  /** Effective number of species (Hill number of the Shannon index). */
  readonly balance: number;
  /** Multiplier from the Balance on everything living things produce (1 until revealed). */
  readonly balanceMultiplier: number;
  /** Multiplier on Sap from pests (1 = no pests). */
  readonly pests: number;
  /** Multiplier on Seeds from pollinators, ants and jays. */
  readonly seedBonus: number;
  /** Multiplier on seedling growth from overgrazing (1 = none). */
  readonly grazing: number;
  /** Share of the land under tree crowns. */
  readonly canopy: number;
  /** What nitrogen fixers manage in a soil this rich (1 = an empty soil, 0 = a full one). */
  readonly fixation: number;
  /** Multiplier on the nitrogen decomposers release: 0 in a drought, less under pines. */
  readonly decomposition: number;
  /** Share of their nitrogen seedlings get (1 while there is stock). */
  readonly nitrogenSupply: number;
  /** How full the Nitrogen storage is (0 to 1). */
  readonly nitrogenShare: number;
  /** Saturated soil: lichens and mosses suffer. */
  readonly saturated: boolean;
  /** Growth speed of seedlings that need nitrogen, from that share. */
  readonly nitrogenGrowth: number;
  /** Summer drought: thirsty plants produce half. */
  readonly drought: boolean;
  /** Mast year: seeds ×3. */
  readonly mast: boolean;
  /** Multiplier from Ash (prestige) on all production. */
  readonly ash: number;
  /** Multiplier from mother trees on what trees produce. */
  readonly trees: number;
}

export interface Production {
  /** Net change per real second. */
  readonly rates: PerResource;
  readonly lines: Readonly<Record<ResourceId, readonly RateLine[]>>;
  readonly modifiers: Modifiers;
  /** Share of each species' food that is met (1 = fed). */
  readonly fed: Readonly<PerSpecies<number>>;
  /** Prey individuals eaten per game day, per prey species. */
  readonly eaten: Readonly<PerSpecies<number>>;
  /** Species asleep right now (hibernation). */
  readonly asleep: Readonly<PerSpecies<boolean>>;
  /** Storage caps, computed once per step. */
  readonly caps: Readonly<PerResource>;
  /** How many individuals each species' niches can hold. */
  readonly capacity: Readonly<PerSpecies<number>>;
}

function perResource(value: number): PerResource {
  const values = {} as PerResource;
  for (const id of RESOURCE_IDS) {
    values[id] = value;
  }
  return values;
}

function perSpecies<T>(value: T): PerSpecies<T> {
  const values = {} as PerSpecies<T>;
  for (const id of SPECIES_IDS) {
    values[id] = value;
  }
  return values;
}

/** Storage caps: base, plus plantations and animals, times discovery and adaptation multipliers. */
export function getCaps(state: GameState): PerResource {
  const caps = perResource(0);
  for (const id of RESOURCE_IDS) {
    let cap: number = RESOURCES[id].baseCap;
    for (const plant of PLANT_IDS) {
      cap += state.plants[plant] * (PLANTS[plant].storage[id] ?? 0);
    }
    for (const species of SPECIES_IDS) {
      cap += state.animals[species] * (SPECIES[species].storage[id] ?? 0);
    }
    for (const discovery of state.discoveries) {
      cap *= DISCOVERIES[discovery].storageMultiplier[id] ?? 1;
    }
    for (const adaptation of state.adaptations) {
      cap *= ADAPTATIONS[adaptation].storageMultiplier[id] ?? 1;
    }
    caps[id] = cap * (1 + DEEP_ROOTS_STORAGE * state.legacy.perks.deepRoots);
  }
  const silt = siltStorage(state);
  caps.water *= silt;
  caps.humus *= silt;
  return caps;
}

/**
 * Balance index: the effective number of species. Plants count by biomass,
 * animals by population (at least one individual), each group for half.
 */
export function getBalance(state: GameState): number {
  const plants = PLANT_IDS.map((id) => state.plants[id] * PLANTS[id].biomass);
  const animals = SPECIES_IDS.map((id) =>
    state.animals[id] >= 1 ? state.animals[id] * SPECIES[id].balanceWeight : 0,
  );
  const groups = [plants, animals]
    .map((weights) => weights.filter((w) => w > 0))
    .filter((weights) => weights.length > 0);
  let entropy = 0;
  for (const weights of groups) {
    const total = weights.reduce((sum, w) => sum + w, 0);
    for (const weight of weights) {
      const share = weight / total / groups.length;
      entropy -= share * Math.log(share);
    }
  }
  return Math.exp(entropy);
}

function seasonFactor(resource: ResourceId, season: Season): number {
  return SEASON_PRODUCTION_MULTIPLIER[resource]?.[season] ?? 1;
}

/** Share of a need that is met: everything while there is stock, else what flows in. */
function satisfaction(stock: number, income: number, demand: number): number {
  if (stock > 0 || demand <= 0) {
    return 1;
  }
  return Math.min(1, Math.max(0, income) / demand);
}

/** How fast a seedling grows, before overgrazing and nitrogen: winged seeds and rituals. */
export function seedlingSpeed(state: GameState, plant: PlantId): number {
  const winged = plant === 'birch' && state.legacy.perks.wingedSeeds > 0 ? WINGED_SEEDS_GROWTH : 1;
  return winged * ritualGrowth(state);
}

/** Nitrogen a seedling of this plant takes to grow up (less for trees with Mycorrhizae). */
export function nitrogenToGrow(state: GameState, plant: PlantId): number {
  const base = NITROGEN_TO_GROW[plant] ?? 0;
  if (base === 0 || !isTree(plant)) {
    return base;
  }
  return state.discoveries.reduce(
    (need, id) => need * (DISCOVERIES[id].treeSeedlingNitrogen ?? 1),
    base,
  );
}

/** Sun plants suffer under the canopy; shade plants need it. */
function lightFactor(def: PlantDef, canopy: number): number {
  switch (def.light) {
    case 'sun':
      return 1 - canopy;
    case 'shade':
      return Math.min(1, SHADE_BASE + canopy);
    case 'any':
      return 1;
  }
}

/** Adults plus seedlings, for every plant, in one pass over the seedlings. */
function ownedCounts(state: GameState): Record<PlantId, number> {
  const owned = { ...state.plants } as Record<PlantId, number>;
  for (const seedling of state.seedlings) {
    owned[seedling.plant] += 1;
  }
  return owned;
}

export function getProduction(state: GameState): Production {
  const { season, year } = getDate(state);
  const weather = WEATHER[state.weather.kind];
  const caps = getCaps(state);
  const niches = getNiches(state);
  const owned = ownedCounts(state);
  const young = youngCounts(state);
  const canopy = getCanopy(state);
  const capacity = perSpecies(0);
  for (const id of SPECIES_IDS) {
    capacity[id] = capacityFrom(state, id, niches);
  }
  const lines = {} as Record<ResourceId, RateLine[]>;
  for (const id of RESOURCE_IDS) {
    lines[id] = [];
  }
  const income = (id: ResourceId): number =>
    lines[id].reduce((sum, line) => sum + Math.max(0, line.amount), 0);
  const adopted = state.adaptations.map((id) => ADAPTATIONS[id]);

  // Multipliers that depend only on the state.
  const balance = getBalance(state);
  const balanceMultiplier = isBalanceActive(state)
    ? 1 + BALANCE_BONUS_PER_POINT * (balance - 1)
    : 1;
  const insectShare = caps.insects > 0 ? state.resources.insects / caps.insects : 0;
  const pests =
    insectShare > PEST_THRESHOLD
      ? 1 - PEST_MAX_SAP_LOSS * Math.min(1, (insectShare - PEST_THRESHOLD) / (1 - PEST_THRESHOLD))
      : 1;
  let sapBonus = 1;
  let shield = 0;
  let humusPenalty = 0;
  let treeMultiplier = 1;
  for (const plant of PLANT_IDS) {
    sapBonus += state.plants[plant] * PLANTS[plant].sapBonus;
    shield += state.plants[plant] * PLANTS[plant].grazingShield;
    humusPenalty += state.plants[plant] * PLANTS[plant].humusPenalty;
    treeMultiplier += state.plants[plant] * PLANTS[plant].treeBonus;
  }
  for (const species of SPECIES_IDS) {
    shield += state.animals[species] * SPECIES[species].grazingShield;
  }
  sapBonus += adultTrees(state) * adopted.reduce((sum, a) => sum + a.sapPerTree, 0);
  const grazers = SPECIES_IDS.reduce(
    (sum, id) => sum + (SPECIES[id].grazer ? state.animals[id] : 0),
    0,
  );
  const grazed = niches.grassland > 0 ? grazers / niches.grassland : 0;
  const slowdown =
    grazed > OVERGRAZING_THRESHOLD
      ? OVERGRAZING_MAX_SLOWDOWN *
        Math.min(1, (grazed - OVERGRAZING_THRESHOLD) / (1 - OVERGRAZING_THRESHOLD))
      : 0;
  const grazing = 1 - slowdown * rewardFactor(state, 'overgrazing') * (1 - Math.min(1, shield));
  const trial = currentTrial(state);
  const drought = season === 'summer' && state.resources.water < DROUGHT_WATER_SHARE * caps.water;
  // Acid pine litter slows down decay: less Humus, and less nitrogen from decomposers.
  const acid = Math.max(1 - MAX_HUMUS_PENALTY, 1 - humusPenalty);
  const nitrogenShare =
    caps.nitrogen > 0 ? Math.min(1, Math.max(0, state.resources.nitrogen / caps.nitrogen)) : 0;
  const fixation = caps.nitrogen > 0 ? 1 - nitrogenShare : 0;
  // Excess nitrogen kills lichens and mosses.
  const saturated = isResourceRevealed(state, 'nitrogen') && nitrogenShare > SATURATION_SHARE;
  const decomposition = drought ? 0 : acid;
  const plantNitrogen = (plant: PlantId): number =>
    (NITROGEN_FIXERS.includes(plant) ? fixation : 1) *
    (DECOMPOSER_PLANTS.includes(plant) ? decomposition : 1);
  const mast = year === state.mastYear;
  const frostProof = adopted.some((a) => a.frostProof);
  const drinking =
    weather.drinking *
    (season === 'summer' ? adopted.reduce((product, a) => product * a.summerDrinking, 1) : 1);

  // Rain, then what plants drink against what comes in.
  const rain =
    BASE_RAIN_PER_SECOND * SEASON_RAIN_MULTIPLIER[season] * weather.rain * (trial?.water ?? 1);
  lines.water.push({ source: 'rain', count: 0, amount: rain });
  let waterIncome = rain;
  let waterDemand = 0;
  for (const plant of PLANT_IDS) {
    waterIncome += state.plants[plant] * (PLANTS[plant].produces.water ?? 0) * (trial?.water ?? 1);
    waterDemand += owned[plant] * PLANTS[plant].drinks * drinking;
  }
  const waterSupply = satisfaction(state.resources.water, waterIncome, waterDemand);

  // What plants produce: adults, young ones at half, plus what old trees add.
  const sapSeason =
    seasonFactor('sap', season) *
    (season === 'winter' ? adopted.reduce((product, a) => product * a.winterSap, 1) : 1) *
    weather.sap;
  const weatherFactor: Partial<Record<ResourceId, number>> = {
    sap: sapSeason / seasonFactor('sap', season),
    spores: weather.spores,
    nectar: frostProof ? 1 : weather.nectar,
    seeds: mast ? MAST_SEED_MULTIPLIER : 1,
  };
  for (const plant of PLANT_IDS) {
    const def = PLANTS[plant];
    const adults = state.plants[plant];
    const old = state.old[plant];
    const producers = adults + YOUNG_PRODUCTION * young[plant];
    if (producers > 0) {
      const thirst = def.drinks > 0 ? waterSupply * (drought ? DROUGHT_PRODUCTION : 1) : 1;
      const light = lightFactor(def, canopy);
      for (const id of RESOURCE_IDS) {
        const base = def.produces[id] ?? 0;
        const fromOld = def.oldProduces[id] ?? 0;
        if (base === 0 && fromOld === 0) {
          continue;
        }
        let amount =
          producers * base * thirst * light * seasonFactor(id, season) * (weatherFactor[id] ?? 1);
        if (id === 'sap') {
          amount *= sapBonus * pests;
        }
        if (id === 'nitrogen') {
          amount *= plantNitrogen(plant);
        }
        if (saturated && SATURATION_SENSITIVE.includes(plant)) {
          amount *= SATURATION_PRODUCTION;
        }
        amount *= plantRewardFactor(state, plant, id);
        amount =
          (amount + old * fromOld) * balanceMultiplier * (isTree(plant) ? treeMultiplier : 1);
        lines[id].push({ source: plant, count: adults, amount });
      }
    }
    const count = owned[plant];
    if (def.drinks > 0 && count > 0) {
      lines.water.push({
        source: plant,
        count,
        amount: -count * def.drinks * drinking * waterSupply,
      });
    }
  }

  // What animals eat. A second food only covers what the first one could not.
  const asleep = perSpecies(false);
  const active = SPECIES_IDS.filter((id) => {
    asleep[id] = SPECIES[id].hibernates && season === 'winter';
    return state.animals[id] > 0 && !asleep[id];
  });
  const preyNeed = perSpecies(0);
  for (const id of active) {
    for (const food of SPECIES[id].diet) {
      if ('prey' in food) {
        preyNeed[food.prey] += state.animals[id] * food.perDay;
      }
    }
  }
  const preySupply = (prey: SpeciesId): number =>
    preyNeed[prey] <= 0
      ? 1
      : Math.min(1, (MAX_PREDATION_PER_DAY * state.animals[prey]) / preyNeed[prey]);

  const demandFor = (share: (id: SpeciesId) => number): PerResource => {
    const demand = perResource(0);
    for (const id of active) {
      const [first, second] = SPECIES[id].diet;
      const n = state.animals[id];
      if (first !== undefined && 'resource' in first) {
        demand[first.resource] += (n * first.perDay) / SECONDS_PER_DAY;
      }
      if (second !== undefined && 'resource' in second) {
        demand[second.resource] += (n * second.perDay * (1 - share(id))) / SECONDS_PER_DAY;
      }
    }
    return demand;
  };
  const supplyOf = (demand: PerResource): PerResource => {
    const supply = perResource(1);
    for (const id of RESOURCE_IDS) {
      supply[id] = satisfaction(state.resources[id], income(id), demand[id]);
    }
    return supply;
  };
  const foodSupply = (food: Food | undefined, supply: PerResource): number => {
    if (food === undefined) {
      return 0;
    }
    return 'prey' in food ? preySupply(food.prey) : supply[food.resource];
  };
  // First pass with the first foods only, to know how much falls back on the second ones.
  const firstSupply = supplyOf(demandFor(() => 1));
  const firstShare = (id: SpeciesId): number => foodSupply(SPECIES[id].diet[0], firstSupply);
  const supply = supplyOf(demandFor(firstShare));

  const fed = perSpecies(1);
  const eaten = perSpecies(0);
  let seedBonus = 1;
  // Droppings: one line for every animal without a nitrogen rate of its own.
  let droppings = 0;
  let droppingAnimals = 0;
  for (const id of active) {
    const def = SPECIES[id];
    const n = state.animals[id];
    const [first, second] = def.diet;
    const fromFirst = first === undefined ? 1 : foodSupply(first, supply);
    const fromSecond = (1 - fromFirst) * foodSupply(second, supply);
    fed[id] = Math.min(1, fromFirst + fromSecond);

    // `share` is the part of the whole need this food covers, so the amount eaten
    // is that share of a full ration of this food.
    for (const [food, share] of [
      [first, fromFirst],
      [second, fromSecond],
    ] as const) {
      if (food === undefined || share <= 0) {
        continue;
      }
      if ('prey' in food) {
        eaten[food.prey] += n * food.perDay * share;
      } else {
        const amount = (n * food.perDay * share) / SECONDS_PER_DAY;
        lines[food.resource].push({ source: id, count: n, amount: -amount });
      }
    }

    const inSeason = def.activeSeason === null || def.activeSeason === season;
    const output = n * fed[id] * balanceMultiplier * speciesRewardFactor(state, id);
    for (const resource of RESOURCE_IDS) {
      const base = def.produces[resource];
      if (base !== undefined && inSeason) {
        const decomposer = resource === 'nitrogen' && DECOMPOSER_SPECIES.includes(id);
        const amount = output * base * (decomposer ? decomposition : 1);
        lines[resource].push({ source: id, count: n, amount });
      }
    }
    if (def.produces.nitrogen === undefined && inSeason) {
      droppings += output * DROPPINGS_NITROGEN;
      droppingAnimals += n;
    }
    seedBonus += n * def.seedBonus * fed[id];
  }
  if (droppings > 0) {
    lines.nitrogen.push({ source: 'droppings', count: droppingAnimals, amount: droppings });
  }

  // Dead wood that rots away gives its nitrogen back, like other dead matter.
  const rotting =
    ((state.resources.deadwood * RESOURCES.deadwood.decayPerDay) / SECONDS_PER_DAY) *
    DEADWOOD_NITROGEN *
    decomposition;
  if (rotting > 0) {
    lines.nitrogen.push({ source: 'rotting', count: 0, amount: rotting });
  }

  // Multipliers on whole resources: pollinators on seeds, acid pine litter on humus,
  // and what discoveries and adaptations multiply.
  const scale = (id: ResourceId, factor: number, plantsOnly: boolean): void => {
    if (factor === 1) {
      return;
    }
    lines[id] = lines[id].map((line) =>
      line.amount > 0 &&
      line.source !== 'rain' &&
      (!plantsOnly || (PLANT_IDS as readonly string[]).includes(line.source))
        ? { ...line, amount: line.amount * factor }
        : line,
    );
  };
  scale('seeds', seedBonus, true);
  scale('humus', acid * (trial?.humus ?? 1), false);
  scale('nitrogen', trial?.nitrogen ?? 1, false);
  scale('water', trial?.water ?? 1, false);
  const ash =
    (1 + ASH_PRODUCTION_BONUS * activeAsh(state)) *
    (1 + DORMANT_SEED_BONUS * state.legacy.dormantSeeds);
  for (const id of RESOURCE_IDS) {
    let factor = ash;
    for (const discovery of state.discoveries) {
      factor *= DISCOVERIES[discovery].productionMultiplier[id] ?? 1;
    }
    for (const adaptation of adopted) {
      factor *= adaptation.productionMultiplier[id] ?? 1;
    }
    let boost = 1;
    for (const plant of PLANT_IDS) {
      boost += state.plants[plant] * (PLANTS[plant].boosts[id] ?? 0);
    }
    factor *= boost;
    if (id === 'songs' && state.legacy.perks.ancestralSong > 0) {
      factor *= 1 + ANCESTRAL_SONG_BONUS;
    }
    scale(id, factor, false);
  }

  // Perishable resources rot.
  for (const id of RESOURCE_IDS) {
    const decay = RESOURCES[id].decayPerDay;
    if (decay > 0 && state.resources[id] > 0) {
      lines[id].push({
        source: 'decay',
        count: 0,
        amount: (-state.resources[id] * decay) / SECONDS_PER_DAY,
      });
    }
  }

  // Resin matures into Amber once the forest remembers.
  if (hasDiscovery(state, AMBER_REQUIRES) && state.resources.resin > 0) {
    const amount = (state.resources.resin * AMBER_MATURING_PER_DAY) / SECONDS_PER_DAY;
    lines.resin.push({ source: 'maturing', count: 0, amount: -amount });
    lines.amber.push({ source: 'maturing', count: 0, amount });
  }

  // A resource not yet revealed takes no part in the game.
  for (const id of RESOURCE_IDS) {
    if (!isResourceRevealed(state, id)) {
      lines[id] = [];
    }
  }

  // Seedlings take nitrogen as they grow; with the stock empty, they share what comes in.
  let nitrogenDemand = 0;
  let hungrySeedlings = 0;
  if (isResourceRevealed(state, 'nitrogen') && !GROWTH_PAUSED_SEASONS.includes(season)) {
    for (const seedling of state.seedlings) {
      const need = nitrogenToGrow(state, seedling.plant);
      if (need > 0) {
        const perDay = (need / PLANTS[seedling.plant].growthDays) * grazing;
        nitrogenDemand += (perDay * seedlingSpeed(state, seedling.plant)) / SECONDS_PER_DAY;
        hungrySeedlings += 1;
      }
    }
  }
  const nitrogenIncome = lines.nitrogen.reduce((sum, line) => sum + Math.max(0, line.amount), 0);
  const nitrogenSupply = satisfaction(state.resources.nitrogen, nitrogenIncome, nitrogenDemand);
  const nitrogenGrowth = NITROGEN_STARVED_GROWTH + (1 - NITROGEN_STARVED_GROWTH) * nitrogenSupply;
  if (nitrogenDemand > 0) {
    lines.nitrogen.push({
      source: 'seedlings',
      count: hungrySeedlings,
      amount: -nitrogenDemand * nitrogenSupply,
    });
  }

  const rates = perResource(0);
  for (const id of RESOURCE_IDS) {
    rates[id] = lines[id].reduce((sum, line) => sum + line.amount, 0);
  }
  return {
    rates,
    lines,
    modifiers: {
      sapSeason,
      sapBonus,
      waterSupply,
      balance,
      balanceMultiplier,
      pests,
      seedBonus,
      grazing,
      canopy,
      fixation,
      decomposition,
      nitrogenSupply,
      nitrogenGrowth,
      nitrogenShare,
      saturated,
      drought,
      mast,
      ash,
      trees: treeMultiplier,
    },
    fed,
    eaten,
    asleep,
    caps,
    capacity,
  };
}

/** Net change per real second for every resource. */
export function getRates(state: GameState): PerResource {
  return getProduction(state).rates;
}
