import { ADAPTATIONS, ADAPTATION_IDS, type AdaptationId } from '../../data/adaptations';
import { DISCOVERIES, DISCOVERY_IDS, type DiscoveryId } from '../../data/discoveries';
import type { Era } from '../../data/eras';
import type { NicheId } from '../../data/niches';
import { PLANTS, PLANT_IDS, type PlantDef, type PlantId } from '../../data/plants';
import type { ResourceId } from '../../data/resources';
import { SPECIES, SPECIES_IDS, type SpeciesId } from '../../data/species';
import { RITUALS, RITUAL_IDS, type RitualId } from '../../data/spirit';
import { SEASONS, type Season } from '../../data/time';
import { WEATHER, WEATHER_KINDS, type WeatherKind } from '../../data/weather';

/**
 * What the wiki reads out of the game data: who makes, eats or stores what, what
 * unlocks what, in which era. No texts here, so every link stays true to the data.
 */

export type Ref =
  | { readonly kind: 'plant'; readonly id: PlantId }
  | { readonly kind: 'species'; readonly id: SpeciesId }
  | { readonly kind: 'discovery'; readonly id: DiscoveryId }
  | { readonly kind: 'adaptation'; readonly id: AdaptationId }
  | { readonly kind: 'ritual'; readonly id: RitualId };

const plant = (id: PlantId): Ref => ({ kind: 'plant', id });
const species = (id: SpeciesId): Ref => ({ kind: 'species', id });
const discovery = (id: DiscoveryId): Ref => ({ kind: 'discovery', id });
const adaptation = (id: AdaptationId): Ref => ({ kind: 'adaptation', id });
const ritual = (id: RitualId): Ref => ({ kind: 'ritual', id });

function later(a: Era, b: Era): Era {
  return a > b ? a : b;
}

/** The era whose content a discovery unlocks: the one it opens, else the latest one it needs. */
export function discoveryEra(id: DiscoveryId): Era {
  const def = DISCOVERIES[id];
  return def.requires.reduce((era, req) => later(era, discoveryEra(req)), def.era ?? 1);
}

function erasOf(discoveries: readonly DiscoveryId[]): Era {
  return discoveries.reduce<Era>((era, id) => later(era, discoveryEra(id)), 1);
}

/** The era in which a plantation can first be planted. */
export function plantEra(id: PlantId): Era {
  const { requires } = PLANTS[id];
  let era = erasOf(requires.discoveries ?? []);
  for (const other of PLANT_IDS) {
    if (requires.plants?.[other] !== undefined) {
      era = later(era, plantEra(other));
    }
  }
  return era;
}

export function speciesEra(id: SpeciesId): Era {
  return erasOf(SPECIES[id].requires);
}

/** Era I, then every era a discovery opens, in order. */
export function erasInGame(): Era[] {
  const opened = DISCOVERY_IDS.flatMap((id) => {
    const era = DISCOVERIES[id].era;
    return era === undefined ? [] : [era];
  });
  return [...new Set<Era>([1, ...opened])].sort((a, b) => a - b);
}

export function eraOpener(era: Era): DiscoveryId | undefined {
  return DISCOVERY_IDS.find((id) => DISCOVERIES[id].era === era);
}

/** Plantations and species that arrive in an era. */
export function eraContent(era: Era): Ref[] {
  return [
    ...PLANT_IDS.filter((id) => plantEra(id) === era).map(plant),
    ...SPECIES_IDS.filter((id) => speciesEra(id) === era).map(species),
  ];
}

/** Chance that a weather is drawn when a new one starts in this season. */
export function weatherChance(kind: WeatherKind, season: Season): number {
  const total = WEATHER_KINDS.reduce((sum, id) => sum + WEATHER[id].weight[season], 0);
  return total > 0 ? WEATHER[kind].weight[season] / total : 0;
}

export function weatherSeasons(kind: WeatherKind): Season[] {
  return SEASONS.filter((season) => WEATHER[kind].weight[season] > 0);
}

export function producersOf(resource: ResourceId): Ref[] {
  return [
    ...PLANT_IDS.filter(
      (id) =>
        (PLANTS[id].produces[resource] ?? 0) > 0 || (PLANTS[id].oldProduces[resource] ?? 0) > 0,
    ).map(plant),
    ...SPECIES_IDS.filter((id) => (SPECIES[id].produces[resource] ?? 0) > 0).map(species),
  ];
}

/** Plantations that drink water and species that eat this resource. */
export function consumersOf(resource: ResourceId): Ref[] {
  const drinkers = resource === 'water' ? PLANT_IDS.filter((id) => PLANTS[id].drinks > 0) : [];
  return [
    ...drinkers.map(plant),
    ...SPECIES_IDS.filter((id) =>
      SPECIES[id].diet.some((food) => 'resource' in food && food.resource === resource),
    ).map(species),
  ];
}

/** Everything paid with this resource. */
export function buyersOf(resource: ResourceId): Ref[] {
  return [
    ...PLANT_IDS.filter((id) => PLANTS[id].cost[resource] !== undefined).map(plant),
    ...DISCOVERY_IDS.filter((id) => DISCOVERIES[id].cost[resource] !== undefined).map(discovery),
    ...ADAPTATION_IDS.filter((id) => ADAPTATIONS[id].cost[resource] !== undefined).map(adaptation),
    ...RITUAL_IDS.filter((id) => RITUALS[id].cost[resource] !== undefined).map(ritual),
  ];
}

/** Everything that adds storage for this resource, or multiplies it. */
export function storageSourcesOf(resource: ResourceId): Ref[] {
  return [
    ...PLANT_IDS.filter((id) => PLANTS[id].storage[resource] !== undefined).map(plant),
    ...SPECIES_IDS.filter((id) => SPECIES[id].storage[resource] !== undefined).map(species),
    ...DISCOVERY_IDS.filter((id) => DISCOVERIES[id].storageMultiplier[resource] !== undefined).map(
      discovery,
    ),
    ...ADAPTATION_IDS.filter((id) => ADAPTATIONS[id].storageMultiplier[resource] !== undefined).map(
      adaptation,
    ),
  ];
}

export interface NicheProvider {
  readonly ref: Ref;
  readonly count: number;
  /** Only old trees offer it. */
  readonly old: boolean;
}

export function nicheProviders(niche: NicheId): NicheProvider[] {
  const providers: NicheProvider[] = [];
  for (const id of PLANT_IDS) {
    const count = PLANTS[id].niches[niche];
    if (count !== undefined) {
      providers.push({ ref: plant(id), count, old: false });
    }
    const fromOld = PLANTS[id].oldNiches[niche];
    if (fromOld !== undefined) {
      providers.push({ ref: plant(id), count: fromOld, old: true });
    }
  }
  for (const id of SPECIES_IDS) {
    const count = SPECIES[id].makesNiches[niche];
    if (count !== undefined) {
      providers.push({ ref: species(id), count, old: false });
    }
  }
  return providers;
}

/** Plantations, species and adaptations a discovery unlocks. */
export function unlockedBy(id: DiscoveryId): Ref[] {
  return [
    ...PLANT_IDS.filter((p) => PLANTS[p].requires.discoveries?.includes(id)).map(plant),
    ...SPECIES_IDS.filter((s) => SPECIES[s].requires.includes(id)).map(species),
    ...ADAPTATION_IDS.filter((a) => ADAPTATIONS[a].requires.includes(id)).map(adaptation),
    ...RITUAL_IDS.filter((r) => RITUALS[r].requires.includes(id)).map(ritual),
  ];
}

/** Discoveries that need this one. */
export function leadsTo(id: DiscoveryId): DiscoveryId[] {
  return DISCOVERY_IDS.filter((other) => DISCOVERIES[other].requires.includes(id));
}

/** The first discovery that turns the Balance on. */
export function balanceDiscovery(): DiscoveryId | undefined {
  return DISCOVERY_IDS.find((id) => DISCOVERIES[id].revealsBalance === true);
}

/** The first discovery that lets an animal species come: it opens the Fauna tab. */
export function faunaDiscovery(): DiscoveryId | undefined {
  return DISCOVERY_IDS.find((id) => SPECIES_IDS.some((s) => SPECIES[s].requires.includes(id)));
}

/** The first discovery that makes an adaptation available: it opens the Adaptations tab. */
export function adaptationsDiscovery(): DiscoveryId | undefined {
  return DISCOVERY_IDS.find((id) =>
    ADAPTATION_IDS.some((a) => ADAPTATIONS[a].requires.includes(id)),
  );
}

/** The first discovery that makes a ritual of this tab available: it opens the tab. */
function ritualsDiscovery(tab: 'spirit' | 'memory'): DiscoveryId | undefined {
  return DISCOVERY_IDS.find((id) =>
    RITUAL_IDS.some((r) => RITUALS[r].tab === tab && RITUALS[r].requires.includes(id)),
  );
}

export const spiritDiscovery = (): DiscoveryId | undefined => ritualsDiscovery('spirit');
export const memoryDiscovery = (): DiscoveryId | undefined => ritualsDiscovery('memory');

export function plantsWithLight(light: PlantDef['light']): PlantId[] {
  return PLANT_IDS.filter((id) => PLANTS[id].light === light);
}

export function isTreeDef(def: PlantDef): boolean {
  return def.crown > 0;
}

export function grazers(): SpeciesId[] {
  return SPECIES_IDS.filter((id) => SPECIES[id].grazer);
}

/** Species that hunt any of these prey. */
export function predatorsOf(prey: readonly SpeciesId[]): SpeciesId[] {
  return SPECIES_IDS.filter((id) =>
    SPECIES[id].diet.some((food) => 'prey' in food && prey.includes(food.prey)),
  );
}

/** What keeps water in the forest: plantations that make or store it, adaptations that save it. */
export function waterKeepers(): Ref[] {
  return [
    ...PLANT_IDS.filter(
      (id) => (PLANTS[id].produces.water ?? 0) > 0 || PLANTS[id].storage.water !== undefined,
    ).map(plant),
    ...ADAPTATION_IDS.filter(
      (id) =>
        ADAPTATIONS[id].storageMultiplier.water !== undefined || ADAPTATIONS[id].summerDrinking < 1,
    ).map(adaptation),
  ];
}

export interface Shield {
  readonly ref: Ref;
  readonly share: number;
}

/** What protects pines from bark beetles, and by how much (per individual for animals). */
export function beetleShields(): Shield[] {
  return [
    ...SPECIES_IDS.filter((id) => SPECIES[id].beetleShield > 0).map((id) => ({
      ref: species(id),
      share: SPECIES[id].beetleShield,
    })),
    ...ADAPTATION_IDS.filter((id) => ADAPTATIONS[id].beetleShield > 0).map((id) => ({
      ref: adaptation(id),
      share: ADAPTATIONS[id].beetleShield,
    })),
  ];
}

/** Plantations whose thorns protect seedlings from grazers, and by how much each. */
export function grazingShields(): Shield[] {
  return PLANT_IDS.filter((id) => PLANTS[id].grazingShield > 0).map((id) => ({
    ref: plant(id),
    share: PLANTS[id].grazingShield,
  }));
}

export function frostProofAdaptations(): AdaptationId[] {
  return ADAPTATION_IDS.filter((id) => ADAPTATIONS[id].frostProof);
}

export function weatherWith(test: (kind: WeatherKind) => boolean): WeatherKind[] {
  return WEATHER_KINDS.filter(test);
}
