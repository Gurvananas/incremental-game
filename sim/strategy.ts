import { ADAPTATIONS, ADAPTATION_IDS } from '../src/data/adaptations';
import { DISCOVERIES, DISCOVERY_IDS } from '../src/data/discoveries';
import { NICHE_IDS } from '../src/data/niches';
import type { PerkId } from '../src/data/prestige';
import { PLANTS, PLANT_IDS, type PlantId } from '../src/data/plants';
import { RESOURCE_IDS, type Amounts, type ResourceId } from '../src/data/resources';
import { SPECIES_IDS } from '../src/data/species';
import { DROUGHT_WATER_SHARE } from '../src/data/threats';
import { TRIALS } from '../src/data/trials';
import { getDate } from '../src/engine/calendar';
import type { RitualId } from '../src/data/spirit';
import { castRitual } from '../src/engine/rituals';
import { getRitualCost } from '../src/engine/spirit';
import { NEIGHBORS, NEST_BOXES_MAX, SILT_MAX, type NeighborId } from '../src/data/exchanges';
import { canReach, exchange } from '../src/engine/exchanges';
import { BIOME_IDS } from '../src/data/territory';
import { colonize, getBiomeCost, isTerritoryUnlocked } from '../src/engine/territory';
import {
  adapt,
  assignNiches,
  hasOldTreeFor,
  callSize,
  callSpecies,
  discover,
  murmur,
  plant,
} from '../src/engine/actions';
import { canAfford, getAffordability, getPlantCost } from '../src/engine/costs';
import { freeNiches, getNiches, speciesIn } from '../src/engine/habitat';
import { buyPerk } from '../src/engine/prestige';
import { getCaps, getProduction, type Production } from '../src/engine/production';
import type { GameState } from '../src/engine/state';
import {
  hasDiscovery,
  isAdaptationAvailable,
  isDiscoveryAvailable,
  isPlantUnlocked,
  isPlantedTree,
  isSpeciesUnlocked,
  ownedCount,
} from '../src/engine/unlocks';

/** How the simulated player behaves. */
export interface BotProfile {
  /** Clicks on Murmur per real second, while it still clicks. */
  readonly clicksPerSecond: number;
  /** It stops clicking after this many real seconds, like most players. */
  readonly clickForSeconds: number;
  /** It saves up for a plantation only if it can afford it within this many seconds... */
  readonly patienceSeconds: number;
  /** ...plus this share of the time played so far: late game, players wait longer. */
  readonly patienceGrowth: number;
  /** Share of the grassland it lets rabbits have (more means overgrazing). */
  readonly rabbitShare: number;
  /**
   * Under monoculture, it keeps the single tree for the oak (the only way to venerables
   * and Pyrophytia) this many seconds, then settles for another tree to win the trial.
   */
  readonly waitForOakSeconds: number;
  /**
   * Catches every rare event as soon as it appears. The reference player never does: the
   * game must not need it (docs/design.md, "Événements à cliquer").
   */
  readonly catchesWindfalls: boolean;
}

/** A reasonable first-time player: clicks for two minutes, then lets the game run. */
export const ACTIVE_PLAYER: BotProfile = {
  clicksPerSecond: 2,
  clickForSeconds: 120,
  patienceSeconds: 60,
  patienceGrowth: 0.03,
  rabbitShare: 0.5,
  waitForOakSeconds: 3 * 3600,
  catchesWindfalls: false,
};

/** The same player, who also watches the journal and catches every rare event. */
export const ATTENTIVE_PLAYER: BotProfile = { ...ACTIVE_PLAYER, catchesWindfalls: true };

/** Resources whose storage is too small for something the player wants now. */
function blockedStorage(state: GameState): Set<ResourceId> {
  const caps = getCaps(state);
  const wanted: Amounts[] = [
    ...PLANT_IDS.filter((id) => isPlantUnlocked(state, id)).map((id) => getPlantCost(state, id)),
    ...DISCOVERY_IDS.filter((id) => isDiscoveryAvailable(state, id)).map(
      (id) => DISCOVERIES[id].cost,
    ),
  ];
  const blocked = new Set<ResourceId>();
  for (const cost of wanted) {
    for (const id of RESOURCE_IDS) {
      if ((cost[id] ?? 0) > caps[id]) {
        blocked.add(id);
      }
    }
  }
  return blocked;
}

/** A plantation is worth buying if it produces, houses animals, or unblocks storage. */
function isUseful(state: GameState, id: PlantId, blocked: Set<ResourceId>): boolean {
  const def = PLANTS[id];
  if (RESOURCE_IDS.some((r) => blocked.has(r) && (def.storage[r] ?? 0) > 0)) {
    return true;
  }
  switch (id) {
    case 'moss':
    case 'pond':
      return state.resources.water < getCaps(state).water / 2;
    case 'bank':
      return isSpeciesUnlocked(state, 'fox') && getNiches(state).burrow < 4;
    // A first grove for the elders' vigil, then more when venerables outgrow the Glow storage.
    case 'sacredGrove':
      return blocked.has('glow') || ownedCount(state, 'sacredGrove') === 0;
    default:
      return true;
  }
}

/**
 * Nitrogen one more plantation of this kind would bring now: what each one already
 * brings (canopy, rich soil and drought included), or its base rate for a first one.
 */
function nitrogenYield(production: Production, id: PlantId): number {
  const base = PLANTS[id].produces.nitrogen ?? 0;
  const line = production.lines.nitrogen.find((l) => l.source === id);
  return base > 0 && line !== undefined && line.count > 0 ? line.amount / line.count : base;
}

/** Picks the plantation to save for: the one owned the least, among those useful and reachable soon. */
function target(state: GameState, patience: number, oakOnly: boolean): PlantId | undefined {
  const blocked = blockedStorage(state);
  const production = getProduction(state);
  const candidates = PLANT_IDS.filter((id) => {
    if (!isPlantUnlocked(state, id) || !isUseful(state, id, blocked) || !hasOldTreeFor(state, id)) {
      return false;
    }
    if (oakOnly && isPlantedTree(id) && id !== 'oak') {
      return false;
    }
    const affordability = getAffordability(state, getPlantCost(state, id), production);
    return (
      affordability.kind === 'now' ||
      (affordability.kind === 'wait' && affordability.seconds <= patience)
    );
  });
  // Water first when plants go short of it: thirsty plants slow down, and everything with
  // them. Not when water is merely low against its storage: moss and ponds raise the
  // storage, so the player would buy them forever. Then a home for a species that has
  // none yet, then storage that unblocks something.
  const watering =
    production.modifiers.waterSupply < 1
      ? candidates.filter((id) => (PLANTS[id].produces.water ?? 0) > 0)
      : [];
  // Then nitrogen, when seedlings go short of it: whatever brings the most of it now
  // (clover while the canopy is open, fungi under it).
  if (watering.length === 0 && production.modifiers.nitrogenSupply < 1) {
    const feeding = candidates
      .filter((id) => nitrogenYield(production, id) > 0)
      .sort((a, b) => nitrogenYield(production, b) - nitrogenYield(production, a));
    if (feeding[0] !== undefined) {
      return feeding[0];
    }
  }
  const homeless = NICHE_IDS.filter(
    (niche) =>
      getNiches(state)[niche] === 0 && speciesIn(niche).some((id) => isSpeciesUnlocked(state, id)),
  );
  const housing = candidates.filter((id) =>
    homeless.some((niche) => (PLANTS[id].niches[niche] ?? 0) > 0),
  );
  const unblocking = candidates.filter((id) =>
    RESOURCE_IDS.some((r) => blocked.has(r) && (PLANTS[id].storage[r] ?? 0) > 0),
  );
  const pool =
    watering.length > 0
      ? watering
      : housing.length > 0
        ? housing
        : unblocking.length > 0
          ? unblocking
          : candidates;
  pool.sort((a, b) => ownedCount(state, a) - ownedCount(state, b));
  return pool[0];
}

/** Shares free niches between the species that can use them, rabbits kept in check. */
function assignAll(state: GameState, profile: BotProfile): GameState {
  let next = state;
  for (const niche of NICHE_IDS) {
    const species = speciesIn(niche).filter((id) => isSpeciesUnlocked(next, id));
    for (let i = 0; i < 100 && species.length > 0 && freeNiches(next, niche) > 0; i++) {
      species.sort((a, b) => next.assignments[a] - next.assignments[b]);
      const id = species[0];
      if (id === undefined) {
        break;
      }
      if (
        id === 'rabbit' &&
        next.assignments.rabbit >= getNiches(next).grassland * profile.rabbitShare
      ) {
        break;
      }
      const assigned = assignNiches(next, id, 1);
      if (assigned === next) {
        break;
      }
      next = assigned;
    }
  }
  return next;
}

/**
 * An old oak does not wait: storms bring old trees down, so the player turns each
 * one into a mother tree or a venerable at once, the one owned the least first.
 */
function convertOldTrees(state: GameState): { state: GameState; bought: boolean } {
  let next = state;
  let bought = false;
  for (let i = 0; i < 20; i++) {
    const options = PLANT_IDS.filter(
      (id) =>
        PLANTS[id].fromOld !== null &&
        isPlantUnlocked(next, id) &&
        hasOldTreeFor(next, id) &&
        canAfford(next, getPlantCost(next, id)),
    ).sort((a, b) => ownedCount(next, a) - ownedCount(next, b));
    const id = options[0];
    if (id === undefined) {
      break;
    }
    next = plant(next, id);
    bought = true;
  }
  return { state: next, bought };
}

/**
 * Rituals: rain when a summer drought looms, a blessing in spring or summer
 * when tree seedlings are waiting. Old oaks are converted first.
 */
function castRituals(state: GameState): { state: GameState; bought: boolean } {
  const { season } = getDate(state);
  const { active } = state.rituals;
  // Glow kept for the next venerable: an old oak that finds it short becomes a mother tree.
  const reserve = isPlantUnlocked(state, 'venerable')
    ? (getPlantCost(state, 'venerable').glow ?? 0)
    : 0;
  const cast = (current: GameState, id: RitualId): GameState =>
    current.resources.glow - (getRitualCost(current, id).glow ?? 0) >= reserve
      ? castRitual(current, id)
      : current;
  let next = state;
  const thirsty = state.resources.water < 2 * DROUGHT_WATER_SHARE * getCaps(state).water;
  if (season === 'summer' && thirsty && active.rainCall === 0) {
    next = cast(next, 'rainCall');
  }
  const growing = season === 'spring' || season === 'summer';
  const trees = next.seedlings.filter((s) => PLANTS[s.plant].crown > 0).length;
  if (growing && trees > 0 && active.seedBlessing === 0) {
    next = cast(next, 'seedBlessing');
  }
  if (active.eldersVigil === 0) {
    next = cast(next, 'eldersVigil');
  }
  // Rings pay for Pyrophytia first; once it is known, they bend time before the Fire.
  if (hasDiscovery(next, 'pyrophytia')) {
    next = cast(next, 'dreamedSeason');
    next = cast(next, 'longSummer');
  }
  return { state: next, bought: next !== state };
}

/** When a neighbour is worth paying: surplus that would rot, overflow or turn into pests. */
function wantsExchange(state: GameState, id: NeighborId): boolean {
  const caps = getCaps(state);
  const share = (resource: ResourceId): number => state.resources[resource] / caps[resource];
  switch (id) {
    // What overflows, or nitrogen when seedlings go short of it: the rest of the dead
    // wood is saved for plantations.
    case 'river':
      return share('deadwood') >= 0.99 || getProduction(state).modifiers.nitrogenSupply < 1;
    // Insects over half the storage are pests.
    case 'marsh':
      return share('insects') >= 0.5 && state.exchanges.silt < SILT_MAX;
    // Minerals for the next land, once the Territory is open.
    case 'mountain':
      return (
        isTerritoryUnlocked(state) &&
        state.biomes.length < BIOME_IDS.length &&
        state.resources.minerals < (getBiomeCost(state).minerals ?? 0) &&
        share('seeds') >= 0.5
      );
    // Trust is banked in autumn, when berries abound: spring has none to give.
    case 'village':
      return (
        (share('berries') >= 0.99 && state.exchanges.nestBoxes < NEST_BOXES_MAX) ||
        state.exchanges.trust.village < 60
      );
  }
}

/** Trades with the neighbours while the migrants are here. */
function trade(state: GameState): { state: GameState; bought: boolean } {
  let next = state;
  for (const id of Object.keys(NEIGHBORS) as NeighborId[]) {
    for (let i = 0; i < 10 && canReach(next, id) && wantsExchange(next, id); i++) {
      const traded = exchange(next, id);
      if (traded === next) {
        break;
      }
      next = traded;
    }
  }
  return { state: next, bought: next !== state };
}

/** Colonises the next land as soon as it can pay for it. */
function expand(state: GameState): { state: GameState; bought: boolean } {
  const id = BIOME_IDS.find((biome) => !state.biomes.includes(biome));
  if (id === undefined) {
    return { state, bought: false };
  }
  const next = colonize(state, id);
  return { state: next, bought: next !== state };
}

/** The order in which the simulated player spends dormant seeds. */
const PERK_ORDER: readonly PerkId[] = [
  'lichenMemory',
  'fertileSoil',
  'deepRoots',
  'wingedSeeds',
  'soilBank',
  'ancestralSong',
  'pyrophyticPines',
  'controlledFires',
  'earlySpirit',
];

/** Spends dormant seeds on the seed bank, in a sensible order. */
export function buyPerks(state: GameState): GameState {
  let next = state;
  for (const id of PERK_ORDER) {
    for (let level = 0; level < 5; level++) {
      const bought = buyPerk(next, id);
      if (bought === next) {
        break;
      }
      next = bought;
    }
  }
  return next;
}

/** One real second of decisions. Returns the new state and whether anything was bought. */
export function botTurn(
  state: GameState,
  elapsedSeconds: number,
  profile: BotProfile,
): { state: GameState; bought: boolean } {
  let next = state;
  let bought = false;
  if (elapsedSeconds < profile.clickForSeconds) {
    for (let i = 0; i < profile.clicksPerSecond; i++) {
      next = murmur(next);
    }
  }
  for (const id of DISCOVERY_IDS) {
    if (isDiscoveryAvailable(next, id) && canAfford(next, DISCOVERIES[id].cost)) {
      next = discover(next, id);
      bought = true;
    }
  }
  for (const id of ADAPTATION_IDS) {
    if (isAdaptationAvailable(next, id) && canAfford(next, ADAPTATIONS[id].cost)) {
      next = adapt(next, id);
      bought = true;
    }
  }
  next = assignAll(next, profile);
  for (const id of SPECIES_IDS) {
    if (callSize(next, id) >= 1) {
      const called = callSpecies(next, id);
      bought ||= called !== next;
      next = called;
    }
  }
  const converted = convertOldTrees(next);
  next = converted.state;
  bought ||= converted.bought;
  const traded = trade(next);
  next = traded.state;
  bought ||= traded.bought;
  const expanded = expand(next);
  next = expanded.state;
  bought ||= expanded.bought;
  const cast = castRituals(next);
  next = cast.state;
  bought ||= cast.bought;
  const patience = profile.patienceSeconds + profile.patienceGrowth * elapsedSeconds;
  const oakOnly =
    next.trial !== null &&
    TRIALS[next.trial].singleTree &&
    elapsedSeconds < profile.waitForOakSeconds;
  for (let i = 0; i < 20; i++) {
    const id = target(next, patience, oakOnly);
    if (id === undefined || !canAfford(next, getPlantCost(next, id))) {
      break;
    }
    next = plant(next, id);
    bought = true;
  }
  return { state: next, bought };
}
