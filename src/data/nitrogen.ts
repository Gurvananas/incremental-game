import type { PlantId } from './plants';
import type { SpeciesId } from './species';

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
