import type { PlantId } from '../../data/plants';

/**
 * Hand-drawn silhouettes of the illustrated band, in flat shapes. Each part is painted
 * by a CSS class `b-<paint>` (style.css): the season and the theme only change colours.
 * A drawing stands on the middle of its bottom edge.
 */

export const PAINTS = [
  'wood',
  'twig',
  'bark',
  'bark-mark',
  'bark-grey',
  'birch',
  'hazel',
  'oak',
  'beech',
  'pine',
  'mother',
  'snow',
  'catkin',
  'grass',
  'moss',
  'lichen',
  'rock',
  'clover',
  'clover-flower',
  'stem',
  'flower-a',
  'flower-b',
  'flower-heart',
  'water',
  'water-light',
  'reed',
  'cane',
  'bramble',
  'berry',
  'earth',
  'hollow',
  'cut',
  'cap',
  'cap-spot',
  'fungus-stem',
  'stone',
  'glow',
  'glow-line',
  'sprout',
] as const;
export type Paint = (typeof PAINTS)[number];

/** Paints of the sky and the land behind the silhouettes (band.ts). */
export const BACKDROP_PAINTS = [
  'sky-top',
  'sky-low',
  'hill',
  'ground',
  'ground-near',
  'haze',
] as const;
export type BackdropPaint = (typeof BACKDROP_PAINTS)[number];

/** Paints drawn as open lines: their parts carry a stroke width. */
export const STROKE_PAINTS: readonly Paint[] = ['twig', 'cane', 'glow-line'];

/** One part of a drawing. Plants use `Paint`; animals have their own list (animals.ts). */
export interface ShapePart<P extends string = Paint> {
  readonly paint: P;
  readonly tag: 'path' | 'circle' | 'ellipse' | 'rect';
  readonly attributes: Readonly<Record<string, number | string>>;
  /** Drawn on a share of the silhouettes only (layout.ts), so that a detail does not repeat. */
  readonly rare?: boolean;
}

export interface Shape<P extends string = Paint> {
  readonly width: number;
  readonly height: number;
  readonly parts: readonly ShapePart<P>[];
}

export type ShapeId = PlantId | 'sprout';

const path = (paint: Paint, d: string): ShapePart => ({ paint, tag: 'path', attributes: { d } });

/** An open line, for the paints drawn with a stroke (twig, cane, glow-line). */
const line = (paint: Paint, d: string, width: number): ShapePart => ({
  paint,
  tag: 'path',
  attributes: { d, 'stroke-width': width },
});

const circles = (paint: Paint, list: readonly (readonly [number, number, number])[]) =>
  list.map(([cx, cy, r]): ShapePart => ({ paint, tag: 'circle', attributes: { cx, cy, r } }));

const ellipses = (
  paint: Paint,
  list: readonly (readonly [number, number, number, number])[],
): ShapePart[] =>
  list.map(([cx, cy, rx, ry]) => ({ paint, tag: 'ellipse', attributes: { cx, cy, rx, ry } }));

const rect = (paint: Paint, x: number, y: number, width: number, height: number): ShapePart => ({
  paint,
  tag: 'rect',
  attributes: { x, y, width, height, rx: height / 2 },
});

export const SHAPES: Readonly<Record<ShapeId, Shape>> = {
  // Back layer: the trees. Branches are drawn under the leaves, for the winter.
  birch: {
    width: 40,
    height: 100,
    parts: [
      path('bark', 'M18.6 100 L19.3 24 L20.7 24 L21.4 100 Z'),
      path(
        'bark-mark',
        'M18.8 90h2.3v1.1h-2.3z M19 78h1.4v0.9h-1.4z M20 66h1.1v0.9h-1.1z M19.1 54h1.6v0.8h-1.6z M19.6 42h1.1v0.8h-1.1z',
      ),
      line(
        'twig',
        'M20 62 L11 47 L8 44 M20 54 L29 40 L32 36 M20 46 L13 32 M20 38 L26.5 26 M20 30 L16 20',
        0.8,
      ),
      ...ellipses('birch', [
        [20, 22, 8, 12],
        [13.5, 38, 8, 11],
        [27, 35, 8, 11],
        [20, 50, 10, 9],
        [11, 52, 5, 6],
        [29, 50, 5, 6],
      ]),
    ],
  },
  pine: {
    width: 36,
    height: 100,
    parts: [
      path('wood', 'M16.6 100 L17.2 72 L18.8 72 L19.4 100 Z'),
      path(
        'pine',
        'M18 4 L23.5 18 L21 17.5 L27 32 L23.5 31.5 L30 47 L26 46.5 L33 63 L28 62.5 L35 78 L1 78 L8 62.5 L3 63 L10 46.5 L6 47 L12.5 31.5 L9 32 L15 17.5 L12.5 18 Z',
      ),
      path(
        'snow',
        'M18 4 L23.5 18 L22 17.6 L18 7.5 L14 17.6 L12.5 18 Z M21 17.5 L27 32 L25.5 31.6 L20.6 19.6 Z M15 17.5 L9 32 L10.5 31.6 L15.4 19.6 Z M23.5 31.5 L30 47 L28.4 46.6 L23 33.6 Z M12.5 31.5 L6 47 L7.6 46.6 L13 33.6 Z M26 46.5 L33 63 L31.3 62.6 L25.5 48.6 Z M10 46.5 L3 63 L4.7 62.6 L10.5 48.6 Z M28 62.5 L35 78 L33.2 77.6 L27.5 64.6 Z M8 62.5 L1 78 L2.8 77.6 L8.5 64.6 Z',
      ),
    ],
  },
  oak: {
    width: 70,
    height: 100,
    parts: [
      path(
        'wood',
        'M30 100 C31.5 88 31.5 74 31 64 C28 58 24 54 19 50 L20.5 48.5 C25 51.5 29 54 32.5 58 C33 52 33.5 46 33.5 40 L36.5 40 C36.5 47 37 53 37.5 58 C41 53.5 45.5 50 51 47.5 L52 49.5 C47 52.5 43 56.5 39 63 C38.5 74 38.5 88 40 100 Z',
      ),
      line(
        'twig',
        'M20 49 L12 41 L7 39 M20 49 L16 38 M35 40 L30 26 L24 19 M35 40 L40 22 L47 16 M35 40 L35 18 M51 48 L59 40 M51 48 L56 36',
        1.2,
      ),
      ...circles('oak', [
        [35, 28, 17],
        [20, 36, 13],
        [50, 35, 14],
        [26, 20, 11],
        [45, 19, 11],
        [12, 44, 8],
        [58, 44, 8],
        [35, 42, 12],
      ]),
    ],
  },
  beech: {
    width: 60,
    height: 100,
    parts: [
      path('bark-grey', 'M26.5 100 C27.5 86 28 72 28 56 L32 56 C32 72 32.5 86 33.5 100 Z'),
      line(
        'twig',
        'M30 60 L16 40 L9 36 M30 58 L44 38 L51 34 M30 56 L30 14 M30 50 L21 24 M30 50 L39 24',
        1.1,
      ),
      ...ellipses('beech', [
        [30, 32, 24, 26],
        [14, 46, 11, 9],
        [46, 46, 11, 9],
        [30, 52, 14, 7],
      ]),
    ],
  },
  motherTree: {
    width: 90,
    height: 100,
    parts: [
      line(
        'glow-line',
        'M30 99.6 C22 98.4 14 99.4 3 98.2 M60 99.6 C68 98.4 76 99.4 87 98.2 M38 99.8 C30 99 26 99.6 18 99.4',
        0.6,
      ),
      path(
        'wood',
        'M37 98 C40 86 40 72 40 60 C34 54 26 50 18 48 L19 45.5 C27 47 35 50 41 55 C41.5 48 41.5 42 41 36 L49 36 C48.5 42 48.5 48 49 55 C55 50 63 47 72 45.5 L73 48 C64 50 56 54 50 60 C50 72 50 86 53 98 Z M28 100 C34 98 37 95 39 88 L51 88 C53 95 56 98 62 100 Z',
      ),
      line(
        'twig',
        'M45 36 L45 12 M45 36 L33 18 L27 12 M45 36 L58 16 L65 10 M19 47 L9 40 M72 47 L82 40',
        1.4,
      ),
      ...circles('mother', [
        [45, 26, 18],
        [28, 30, 15],
        [62, 30, 15],
        [15, 40, 11],
        [75, 40, 11],
        [36, 16, 12],
        [55, 15, 12],
        [45, 42, 13],
        [26, 44, 9],
        [64, 44, 9],
      ]),
      ...circles('glow', [
        [12, 98.6, 0.9],
        [78, 98.6, 0.9],
        [22, 99.2, 0.6],
        [68, 99.2, 0.6],
      ]),
    ],
  },
  venerable: {
    width: 100,
    height: 100,
    parts: [
      path(
        'wood',
        'M33 100 C38 90 39 80 38 68 C33 62 25 58 15 57 L16 53 C26 53.5 34 56.5 40 61 C40 54 38 47 35 41 L40 39 C43 45 45 52 46 58 C48 51 51 44 55 39 L59 41 C56 47 54 54 54 61 C60 56 69 52 80 51 L81 55 C71 57 63 61 59 68 C58 80 60 90 66 100 Z',
      ),
      ...ellipses('hollow', [[48, 84, 4, 7]]),
      line(
        'twig',
        'M37 40 L28 22 L22 16 M37 40 L37 14 M57 40 L66 18 L72 12 M16 55 L6 47 M80 53 L88 45',
        1.8,
      ),
      // A dead limb that no longer leafs out, on a few of them.
      { ...line('twig', 'M57 40 L80 28 L93 21 M84 26 L87 17', 2), rare: true },
      ...circles('oak', [
        [30, 28, 14],
        [48, 22, 15],
        [66, 28, 13],
        [18, 40, 10],
        [40, 38, 11],
        [58, 38, 10],
        [78, 41, 9],
        [36, 14, 9],
        [56, 10, 8],
      ]),
    ],
  },

  // Middle layer: shrubs, banks, dead wood and the sacred grove.
  hazel: {
    width: 44,
    height: 36,
    parts: [
      line(
        'twig',
        'M22 36 L11 12 M22 36 L17 5 M22 36 L25 9 M22 36 L32 17 M22 36 L5 20 M22 36 L38 25',
        1.2,
      ),
      // Leaning a little: drawn as a mirror image half the time, they no longer line up.
      ...circles('hazel', [
        [11, 14, 8],
        [17, 7, 7],
        [25, 11, 7.5],
        [32, 18, 7],
        [6, 22, 6],
        [37, 26, 5.5],
        [20, 19, 10],
      ]),
      // Catkins hang from the bare twigs at the end of winter.
      ...ellipses('catkin', [
        [11.3, 13.6, 0.7, 1.8],
        [17.2, 6.8, 0.7, 1.8],
        [25, 10.8, 0.7, 1.8],
        [32, 18.8, 0.7, 1.8],
        [5.4, 21.8, 0.7, 1.8],
        [38, 26.8, 0.7, 1.8],
      ]),
    ],
  },
  sacredGrove: {
    width: 44,
    height: 26,
    parts: [
      path(
        'stone',
        'M6 26 L6.6 8 C7 5 10.5 4.5 11.5 7.5 L12.6 26 Z M31 26 L31.8 10 C32.4 7.6 35.8 7.4 36.4 10 L37.4 26 Z M17 26 L17.8 18 C18.4 16.4 25.6 16.4 26.2 18 L27 26 Z',
      ),
      ...ellipses('moss', [
        [9.4, 24.6, 3.6, 1.3],
        [34.4, 24.8, 3.4, 1.1],
        [22, 25, 5, 0.9],
      ]),
      path(
        'snow',
        'M6.7 8.4 C7.2 5.6 10.4 5 11.4 7.6 L11.5 9 C10 7.8 8.4 7.8 6.7 9.6 Z M31.8 10.2 C32.4 7.8 35.6 7.6 36.3 10 L36.3 11.2 C35 10.2 33.2 10.2 31.8 11.4 Z M17.8 18 C18.4 16.4 25.6 16.4 26.2 18 L26.3 19 C24 18 20 18 17.7 19 Z',
      ),
      ...circles('glow', [
        [22, 12, 1],
        [15, 6, 0.7],
        [28, 4.5, 0.8],
        [40, 14, 0.6],
        [3.5, 15, 0.6],
        [22, 19.6, 1.3],
      ]),
    ],
  },
  bank: {
    width: 60,
    height: 14,
    parts: [
      path('earth', 'M0 14 C8 13 12 4 24 3 C36 2 46 5 52 9 C55 11 57 13 60 14 Z'),
      ...ellipses('rock', [
        [18, 11, 2.2, 1.3],
        [41, 10.5, 1.8, 1.1],
      ]),
      path(
        'grass',
        'M10 8 C14 5 18 3.4 24 3 C34 2.4 44 4.6 52 9 L50 6.5 L48 7.6 L46.5 4.8 L44 6.2 L42.5 3.6 L40 5 L38.5 2.4 L36 3.8 L34.5 1.5 L32 3 L30.5 1 L28 2.6 L26.5 0.8 L24 2.4 L22 0.9 L20.5 2.8 L18 1.6 L17 3.8 L14.5 3 L13.5 5.2 L11 5 Z',
      ),
      path(
        'snow',
        'M8 9.5 C14 4.5 20 3 26 2.8 C38 2.4 46 5 53 9.6 C46 7.5 38 5.6 26 5.4 C18 5.6 13 7.2 8 9.5 Z',
      ),
    ],
  },
  hollowStump: {
    width: 26,
    height: 20,
    parts: [
      path(
        'wood',
        'M3 20 C5 18 6 15 6 6 L20 6 C20 15 21 18 23 20 Z M0 20 C3 19 5 17 7 14 L8 20 Z M26 20 C23 19 21 17 19 14 L18 20 Z',
      ),
      ...ellipses('cut', [[13, 6, 7, 2]]),
      ...ellipses('hollow', [[13, 6.2, 4.4, 1.2]]),
      path('hollow', 'M10 20 C10 15 11.5 12 13 12 C14.5 12 16 15 16 20 Z'),
      path('moss', 'M6 16 C6 12 7 9 8.6 9.4 C8 12 8.2 15 9 20 L5.2 20 Z'),
      ...ellipses('snow', [[13, 5.4, 7, 1.6]]),
    ],
  },
  deadwoodPile: {
    width: 40,
    height: 14,
    parts: [
      rect('wood', 2, 8, 20, 6),
      rect('wood', 18, 8.4, 20, 5.6),
      rect('wood', 9, 3, 22, 5.6),
      ...circles('cut', [
        [5, 11, 3],
        [35.2, 11.2, 2.8],
        [11.8, 5.8, 2.8],
      ]),
      ...circles('hollow', [
        [5, 11, 0.7],
        [35.2, 11.2, 0.6],
        [11.8, 5.8, 0.6],
      ]),
      ...ellipses('moss', [[23, 3.4, 4, 1]]),
      path('snow', 'M12 3.4 C15 2.6 27 2.6 30.4 3.6 L30 4.4 C27 3.6 15 3.6 12 4.4 Z'),
    ],
  },
  brambles: {
    width: 44,
    height: 18,
    parts: [
      line(
        'cane',
        'M4 18 C6 8 14 4 20 9 M12 18 C14 6 26 3 30 12 M22 18 C24 9 34 5 40 14 M30 18 C31 12 36 10 42 17',
        1.1,
      ),
      ...circles('bramble', [
        [8, 12, 4],
        [15, 8, 4.5],
        [22, 10, 4],
        [28, 8, 4.5],
        [35, 11, 4],
        [40, 14.5, 3.5],
        [18, 14, 3.8],
        [30, 14, 3.8],
        [11, 15, 3],
      ]),
      // White flowers in spring, red then black berries.
      ...circles('berry', [
        [10, 9.5, 1.1],
        [17, 5, 1.1],
        [25, 7, 1.1],
        [31, 5.5, 1.1],
        [37, 9, 1.1],
        [21, 13.5, 1],
        [33, 12, 1],
        [14, 13, 1],
      ]),
    ],
  },
  fungi: {
    width: 18,
    height: 13,
    parts: [
      path(
        'fungus-stem',
        'M4.3 13 L4.6 7 L6.4 7 L6.8 13 Z M10.6 13 L10.9 4.5 L12.9 4.5 L13.3 13 Z M15 13 L15.2 9.6 L16.3 9.6 L16.5 13 Z',
      ),
      path(
        'cap',
        'M1.5 7.6 C1.8 4.2 9.2 4.2 9.5 7.6 Z M7.2 5 C7.5 0.6 16.3 0.6 16.6 5 Z M12.9 9.9 C13.1 7.7 17.7 7.7 17.9 9.9 Z',
      ),
      ...circles('cap-spot', [
        [4, 6, 0.5],
        [6.8, 5.6, 0.45],
        [10, 2.8, 0.6],
        [13.4, 2.2, 0.5],
        [12, 3.9, 0.4],
        [15.4, 8.8, 0.35],
      ]),
    ],
  },

  // Front layer: low plants and the pond.
  pond: {
    width: 46,
    height: 9,
    parts: [
      ...ellipses('water', [[23, 6.6, 20, 2.4]]),
      path(
        'water-light',
        'M10 6 C14 5.2 20 5 26 5.2 C22 5.8 16 6 10 6.4 Z M28 7.4 C31 7 35 7 37 7.2 C34 7.8 31 7.9 28 7.4 Z',
      ),
      path(
        'reed',
        'M3.6 8 L4.2 0.8 L4.8 8 Z M5.4 8 L6.6 2.4 L6.6 8 Z M2 8 L2.2 3.4 L2.8 8 Z M41 8 L41.8 2 L42.4 8 Z M43 8 L43.6 4 L44 8 Z',
      ),
      ...ellipses('wood', [
        [4.2, 2.4, 0.55, 1.3],
        [41.8, 3.2, 0.5, 1.2],
      ]),
    ],
  },
  flowers: {
    width: 16,
    height: 16,
    parts: [
      path(
        'stem',
        'M3.6 16 L3.9 6 L4.4 16 Z M8 16 L8.2 2.6 L8.7 16 Z M12.4 16 L12.6 7.6 L13.1 16 Z M4 12 C2 11 1.2 10 1 9 C2.4 9.4 3.4 10.2 4 12 Z M8.5 11 C10.6 10 11.6 9 12 8 C10.4 8.4 9.2 9.4 8.5 11 Z',
      ),
      ...circles('flower-a', [
        [4.1, 4.2, 1.3],
        [5.3, 5.4, 1.3],
        [4.1, 6.6, 1.3],
        [2.9, 5.4, 1.3],
        [12.85, 7.6, 1.5],
      ]),
      ...circles('flower-b', [
        [8.45, 1.4, 1.2],
        [9.65, 2.3, 1.2],
        [9.2, 3.7, 1.2],
        [7.7, 3.7, 1.2],
        [7.25, 2.3, 1.2],
      ]),
      ...circles('flower-heart', [
        [4.1, 5.4, 0.7],
        [8.45, 2.6, 0.7],
      ]),
    ],
  },
  grass: {
    width: 14,
    height: 12,
    parts: [
      path(
        'grass',
        'M1 12 C2 9 2.5 6 2 3 C3.6 6 4 9 4.2 12 Z M3.4 12 C4.2 8 5.4 4 7 0.6 C6.6 4.5 6.4 8.4 6.6 12 Z M6 12 C6.6 8.6 8 5.4 10.4 2.4 C9.4 5.8 8.8 9 8.8 12 Z M8.4 12 C9.4 9.2 11 7 13.4 5 C12 7.6 11.4 9.8 11.2 12 Z',
      ),
    ],
  },
  clover: {
    width: 16,
    height: 8,
    parts: [
      path(
        'clover',
        'M0 8 C1 6.4 15 6.4 16 8 Z M2.8 8 L3 4.4 L3.3 8 Z M7.8 8 L8 3.4 L8.3 8 Z M12.8 8 L13 4.6 L13.3 8 Z',
      ),
      ...circles('clover', [
        [2.3, 4.1, 1.1],
        [3.9, 4.1, 1.1],
        [3.1, 2.9, 1.1],
        [7.3, 3.1, 1.1],
        [8.9, 3.1, 1.1],
        [8.1, 1.9, 1.1],
        [12.3, 4.3, 1.1],
        [13.9, 4.3, 1.1],
        [13.1, 3.1, 1.1],
      ]),
      path('stem', 'M5.4 8 L5.6 3.4 L5.9 8 Z M10.6 8 L10.8 3.8 L11.1 8 Z'),
      ...circles('clover-flower', [
        [5.65, 2.4, 1.3],
        [10.85, 2.8, 1.2],
      ]),
    ],
  },
  lichen: {
    width: 16,
    height: 9,
    parts: [
      path('rock', 'M0.5 9 C0.8 5 3 1.6 7 1.2 C11.5 0.8 15 4 15.5 9 Z'),
      ...ellipses('lichen', [
        [5, 4.2, 2.2, 1.4],
        [10.5, 3.4, 2, 1.2],
        [12.8, 6.6, 1.6, 1.1],
        [3.2, 7, 1.3, 0.9],
        [8, 6.4, 1.2, 0.8],
      ]),
      path(
        'snow',
        'M2 4 C3.5 1.8 6 1.2 8 1.4 C11 1.4 13.4 3 14.4 5.4 C12 3.6 10 3 8 3 C5.6 3 3.6 3.4 2 4 Z',
      ),
    ],
  },
  moss: {
    width: 18,
    height: 6,
    parts: [
      path('moss', 'M0 6 C0.5 3 3 2 5 3 C6 0.8 10 0.6 11.5 2.6 C13.5 1.6 17 2.6 18 6 Z'),
      path(
        'snow',
        'M1 4.4 C2 2.6 4 2.4 5 3.2 C6.2 1.2 10 1 11.5 3 C13.4 2 16.4 2.8 17.2 4.6 C15 3.6 13.6 3.6 11.6 4.2 C10 2.8 7 2.8 5.2 4.4 C3.8 3.6 2.4 3.6 1 4.4 Z',
      ),
    ],
  },

  // A seedling of any kind, until it is grown.
  sprout: {
    width: 12,
    height: 14,
    parts: [
      path(
        'sprout',
        'M5.6 14 L5.8 6 L6.4 6 L6.6 14 Z M6 7 C4 7.4 1.4 6.4 0.8 3.4 C3.4 3 5.4 4.4 6 7 Z M6.2 6 C7 3 9 1.2 11.4 1.2 C11.2 4 9 6 6.2 6 Z',
      ),
    ],
  },
};
