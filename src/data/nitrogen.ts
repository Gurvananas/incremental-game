import type { PlantId } from './plants';
import type { SpeciesId } from './species';
import type { WeatherKind } from './weather';

/**
 * Nitrogen (docs/design.md, "Azote"): clover fixes it from the air in open ground;
 * under the closed forest it comes back mostly through decomposers and animals.
 */

/** Plants that fix nitrogen from the air: they fix less as the soil fills up. */
export const NITROGEN_FIXERS: readonly PlantId[] = ['clover'];

/**
 * Decomposers release nitrogen from dead matter: nothing during a drought (a dry soil
 * no longer decomposes), and less under acid pine litter, like Humus.
 */
export const DECOMPOSER_PLANTS: readonly PlantId[] = ['fungi'];
export const DECOMPOSER_SPECIES: readonly SpeciesId[] = ['earthworm'];

/** Nitrogen released by each unit of dead wood that rots away. */
export const DEADWOOD_NITROGEN = 0.2;

/** Droppings: nitrogen each animal returns per real second, unless its data says otherwise. */
export const DROPPINGS_NITROGEN = 0.0002;

/**
 * Nitrogen a seedling takes to grow up, spread evenly over its growth (none in winter,
 * when seedlings do not grow). Plants not listed need none.
 */
export const NITROGEN_TO_GROW: Readonly<Partial<Record<PlantId, number>>> = {
  flowers: 6,
  brambles: 15,
  hazel: 30,
  pine: 30,
  birch: 60,
  beech: 240,
  oak: 360,
};

/**
 * With the stock empty, seedlings share what comes in and grow at this speed, plus
 * the rest in proportion to the share they get: 0.25 + 0.75 × share.
 */
export const NITROGEN_STARVED_GROWTH = 0.25;

/** Share of the Nitrogen stock that rain washes away on each day of these weathers. */
export const NITROGEN_LEACHING = 0.01;
export const LEACHING_WEATHER: readonly WeatherKind[] = ['rain', 'thunderstorm'];

/**
 * Saturated soil (a threat): above this share of the Nitrogen storage, the plants that
 * excess nitrogen kills produce this much. The journal warns from the lower share on.
 */
export const SATURATION_SHARE = 0.9;
export const SATURATION_WARNING_SHARE = 0.75;
export const SATURATION_SENSITIVE: readonly PlantId[] = ['lichen', 'moss'];
export const SATURATION_PRODUCTION = 0.5;
