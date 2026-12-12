import { PLANT_IDS, type PlantId } from '../../data/plants';
import type { Season } from '../../data/time';
import type { WeatherKind } from '../../data/weather';
import { getDate } from '../../engine/calendar';
import type { GameState } from '../../engine/state';
import { slot } from '../dom';
import { LAYERS, LAYER_KINDS, capOf, place, shownCounts, type Layer, type Shown } from './layout';
import { SHAPES, type BackdropPaint, type Paint, type ShapeId } from './shapes';

/**
 * The illustrated band above the columns: one silhouette per plantation, coloured by
 * the season. Decorative only (hidden from screen readers, no text). The SVG is built
 * once; a render only adds or removes the silhouettes whose count changed.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Height of the band on a wide screen (`.band` in style.css). Each silhouette gets a box
 * this tall at most: on a shorter band it shrinks with the height and stays centred.
 */
const BAND_HEIGHT_PX = 120;

/** Hills and ground, drawn on a 100 × 100 grid stretched to the band. */
const HILL = 'M0 76 C12 70 22 72 34 75 C46 78 58 69 72 71 C84 73 92 76 100 73 L100 100 L0 100 Z';
const GROUND = 'M0 85 C20 83 40 86 60 84.5 C80 83 90 85.5 100 84 L100 100 L0 100 Z';
const NEAR_GROUND = 'M0 95 C30 93.5 70 95.5 100 94 L100 100 L0 100 Z';

type Attributes = Readonly<Record<string, string | number>>;

function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attributes: Attributes = {},
  children: readonly Node[] = [],
): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, String(value));
  }
  element.append(...children);
  return element;
}

const symbolId = (shape: ShapeId, mirrored: boolean): string =>
  mirrored ? `band-${shape}-mirror` : `band-${shape}`;

/** The CSS class that colours a part (style.css). */
const paintClass = (paint: Paint | BackdropPaint): string => `b-${paint}`;

/** A drawing as a symbol, or its mirror image: flipped about its middle. */
function symbol(id: ShapeId, mirrored: boolean): SVGSymbolElement {
  const shape = SHAPES[id];
  const parts = shape.parts.map((part) =>
    svg(part.tag, {
      ...part.attributes,
      // Rare parts only show on the silhouettes that carry `band-rare` (style.css).
      class:
        part.rare === true ? `${paintClass(part.paint)} band-rare-part` : paintClass(part.paint),
    }),
  );
  return svg(
    'symbol',
    {
      id: symbolId(id, mirrored),
      viewBox: `0 0 ${shape.width} ${shape.height}`,
      preserveAspectRatio: 'xMidYMax meet',
    },
    mirrored ? [svg('g', { transform: `matrix(-1 0 0 1 ${shape.width} 0)` }, parts)] : parts,
  );
}

const SHAPE_IDS: readonly ShapeId[] = ['sprout', ...PLANT_IDS];

/** A stretched layer of land: hills and ground keep their place at any width. */
function land(d: string, paint: BackdropPaint, children: readonly Node[] = []): SVGSVGElement {
  return svg(
    'svg',
    { width: '100%', height: '100%', viewBox: '0 0 100 100', preserveAspectRatio: 'none' },
    [...children, svg('path', { d, class: paintClass(paint) })],
  );
}

/** Size of one tile of rain, in pixels: the rain sheet slides by one tile (style.css). */
const RAIN_TILE = [14, 28] as const;

/** Classes of the band: its season, and the weather of the day as `w-<kind>`. */
export function lookOf(season: Season, weather: WeatherKind): string {
  return `${season} w-${weather}`;
}

const percent = (share: number): string => `${(share * 100).toFixed(3)}%`;

/** A new silhouette fades in; one already there when the game loads does not. */
function silhouette(
  plant: PlantId,
  slotNumber: number,
  sprout: boolean,
  fades: boolean,
): SVGUseElement {
  const placed = place(plant, slotNumber, sprout);
  const shapeId: ShapeId = sprout ? 'sprout' : plant;
  const shape = SHAPES[shapeId];
  const width = (placed.height * BAND_HEIGHT_PX * shape.width) / shape.height;
  const classes = [placed.rare ? 'band-rare' : '', fades ? 'band-new' : ''].filter(Boolean);
  return svg('use', {
    ...(classes.length > 0 ? { class: classes.join(' ') } : {}),
    href: `#${symbolId(shapeId, placed.mirrored)}`,
    x: percent(placed.x),
    y: percent(placed.ground - placed.height),
    width: width.toFixed(2),
    height: percent(placed.height),
    transform: `translate(${(-width / 2).toFixed(2)} 0)`,
  });
}

interface Drawn {
  readonly sprout: boolean;
  readonly element: SVGUseElement;
}

export interface Band {
  readonly element: SVGSVGElement;
  render(state: GameState): void;
}

export function createBand(): Band {
  const kinds = {} as Record<PlantId, SVGGElement>;
  const drawn = {} as Record<PlantId, (Drawn | undefined)[]>;
  const shown = {} as Record<PlantId, Shown>;
  for (const id of PLANT_IDS) {
    kinds[id] = svg('g');
    drawn[id] = [];
    shown[id] = { adults: 0, sprouts: 0 };
  }
  const layer = (name: Layer): SVGGElement =>
    svg(
      'g',
      { class: `band-${name}` },
      LAYER_KINDS[name].map((id) => kinds[id]),
    );
  const [back, middle, front] = LAYERS.map(layer) as [SVGGElement, SVGGElement, SVGGElement];

  const element = svg('svg', { class: 'band', 'aria-hidden': 'true', focusable: 'false' }, [
    svg('defs', {}, [
      svg('linearGradient', { id: 'band-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, [
        svg('stop', { offset: 0, class: paintClass('sky-top') }),
        svg('stop', { offset: 1, class: paintClass('sky-low') }),
      ]),
      // Fog lies low: clear above the trees, thick near the ground.
      svg('linearGradient', { id: 'band-mist', x1: 0, y1: 0, x2: 0, y2: 1 }, [
        svg('stop', { offset: 0.3, class: 'band-mist-clear' }),
        svg('stop', { offset: 0.85, class: 'band-mist-thick' }),
      ]),
      // One tile of rain; the sheet slides by exactly one tile, so it loops without a seam.
      svg(
        'pattern',
        {
          id: 'band-rain-drops',
          width: RAIN_TILE[0],
          height: RAIN_TILE[1],
          patternUnits: 'userSpaceOnUse',
        },
        [
          svg('path', { d: 'M11 1 L7 9 M4 15 L1 21', class: 'band-drop' }),
          svg('path', { d: 'M13 22 L11.5 25', class: 'band-drop' }),
        ],
      ),
      ...SHAPE_IDS.flatMap((id) => [symbol(id, false), symbol(id, true)]),
    ]),
    land(GROUND, 'ground', [
      svg('rect', { width: 100, height: 100, fill: 'url(#band-sky)' }),
      svg('path', { d: HILL, class: paintClass('hill') }),
    ]),
    // A pale sun in a heatwave.
    svg('circle', { class: 'band-sun', cx: '85%', cy: '26%', r: 11 }),
    back,
    // A veil of sky between the far trees and the rest gives the picture its depth.
    svg('rect', { width: '100%', height: '100%', class: paintClass('haze') }),
    land(NEAR_GROUND, 'ground-near'),
    middle,
    svg('rect', { class: 'band-mist', width: '100%', height: '100%', fill: 'url(#band-mist)' }),
    front,
    // Weather over everything: rain, and the flash of a thunderstorm (style.css).
    svg('g', { class: 'band-rain' }, [
      svg('rect', {
        class: 'band-rain-sheet',
        x: '-20%',
        y: -2 * RAIN_TILE[1],
        width: '140%',
        height: BAND_HEIGHT_PX + 4 * RAIN_TILE[1],
        fill: 'url(#band-rain-drops)',
      }),
    ]),
    svg('rect', { class: 'band-flash', width: '100%', height: '100%' }),
  ]);

  /** The season colours the band; the day's weather adds its sky, rain or fog (style.css). */
  const setLook = slot((look: string) => {
    element.setAttribute('class', `band ${look}`);
  });

  /** Puts adults, then sprouts, in the first slots of the kind; empties the rest. */
  const redraw = (plant: PlantId, { adults, sprouts }: Shown, fades: boolean): void => {
    const slots = drawn[plant];
    let next: SVGUseElement | null = null;
    for (let i = capOf(plant) - 1; i >= 0; i--) {
      const wanted = i < adults ? false : i < adults + sprouts ? true : undefined;
      const current = slots[i];
      if (current?.sprout !== wanted) {
        current?.element.remove();
        slots[i] =
          wanted === undefined
            ? undefined
            : {
                sprout: wanted,
                element: kinds[plant].insertBefore(silhouette(plant, i, wanted, fades), next),
              };
      }
      next = slots[i]?.element ?? next;
    }
  };

  let loaded = false;
  return {
    element,
    render(state) {
      setLook(lookOf(getDate(state).season, state.weather.kind));
      const counts = shownCounts(state);
      for (const id of PLANT_IDS) {
        const count = counts[id];
        if (count.adults !== shown[id].adults || count.sprouts !== shown[id].sprouts) {
          redraw(id, count, loaded);
          shown[id] = count;
        }
      }
      loaded = true;
    },
  };
}
