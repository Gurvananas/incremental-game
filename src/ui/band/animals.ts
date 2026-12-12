import type { FaunaId } from './fauna';
import type { Shape, ShapePart } from './shapes';

/**
 * Hand-drawn animals of the illustrated band, in flat shapes like the plantations
 * (shapes.ts). Each part is painted by a CSS class `b-<paint>` (style.css). An animal
 * faces right and stands, or flies, on the middle of its bottom edge.
 */

export const ANIMAL_PAINTS = [
  'fur-brown',
  'fur-red',
  'fur-fawn',
  'fur-grey',
  'fur-dark',
  'fur-pale',
  'spines',
  'eye',
  'horn',
  'antler',
  'heron',
  'beak',
  'tit-yellow',
  'feather-blue',
  'feather-dark',
  'jay',
  'woodpecker-red',
  'owl',
  'bee',
  'insect-wing',
  'butterfly',
  'firefly',
  'firefly-glow',
  'stag',
  'stag-glow',
] as const;
export type AnimalPaint = (typeof ANIMAL_PAINTS)[number];

/** Paints drawn as open lines: their parts carry a stroke width. */
export const ANIMAL_STROKE_PAINTS: readonly AnimalPaint[] = ['horn', 'antler'];

export type AnimalShapeId = FaunaId | 'whiteStag';
type Part = ShapePart<AnimalPaint>;

const path = (paint: AnimalPaint, d: string): Part => ({ paint, tag: 'path', attributes: { d } });

const line = (paint: AnimalPaint, d: string, width: number): Part => ({
  paint,
  tag: 'path',
  attributes: { d, 'stroke-width': width },
});

const circle = (paint: AnimalPaint, cx: number, cy: number, r: number): Part => ({
  paint,
  tag: 'circle',
  attributes: { cx, cy, r },
});

const ellipse = (paint: AnimalPaint, cx: number, cy: number, rx: number, ry: number): Part => ({
  paint,
  tag: 'ellipse',
  attributes: { cx, cy, rx, ry },
});

/** Legs, as thin upright boxes from `top` down to the bottom of the drawing. */
const legs = (
  paint: AnimalPaint,
  height: number,
  list: readonly (readonly [number, number, number])[],
): Part[] =>
  list.map(([x, top, width]) => ({
    paint,
    tag: 'rect',
    attributes: { x, y: top, width, height: height - top },
  }));

export const ANIMAL_SHAPES: Readonly<Record<AnimalShapeId, Shape<AnimalPaint>>> = {
  rabbit: {
    width: 14,
    height: 11,
    parts: [
      circle('fur-pale', 2.4, 7.4, 1.4),
      ellipse('fur-brown', 6.8, 7.8, 4.8, 3.2),
      ellipse('fur-brown', 11, 5.6, 2.4, 2),
      path('fur-brown', 'M10 4.4 C9.4 2 9.6 0.2 10.4 0.2 C11.2 0.2 11.4 2.2 11 4.4 Z'),
      path('fur-brown', 'M10.8 4.2 C11 2 11.8 0.6 12.4 0.9 C13 1.2 12.4 3 11.6 4.6 Z'),
      ...legs('fur-brown', 11, [[9.6, 9.6, 1.2]]),
      circle('eye', 11.8, 5.2, 0.45),
    ],
  },
  hedgehog: {
    width: 12,
    height: 7,
    parts: [
      path('spines', 'M0.4 7 C0.2 3.4 2.6 0.6 6 0.5 C8.6 0.5 10.2 2.2 10.4 4.4 L10 7 Z'),
      path('fur-fawn', 'M8.6 3.6 C10 3.6 11.4 4.8 12 6 C11.2 6.8 9.6 7 8.4 7 Z'),
      ...legs('fur-dark', 7, [
        [2.5, 6.2, 1],
        [7.4, 6.2, 1],
      ]),
      circle('eye', 11.6, 6, 0.4),
      circle('eye', 10, 4.9, 0.35),
    ],
  },
  fox: {
    width: 26,
    height: 14,
    parts: [
      path('fur-red', 'M6 7.4 C2.6 7 0.4 8.8 0.2 11.2 C2.4 11.4 4.6 10.6 6.6 9.2 Z'),
      path('fur-pale', 'M0.2 11.2 C0.3 10.2 0.8 9.6 1.6 9.2 C1.8 10.2 1.8 10.8 1.6 11.2 Z'),
      ...legs('fur-dark', 14, [
        [7.4, 9, 1.3],
        [9.2, 9.4, 1.2],
        [15.8, 9, 1.3],
        [17.4, 9.4, 1.2],
      ]),
      ellipse('fur-red', 12.5, 7.6, 7, 3),
      path('fur-pale', 'M17.6 6 C19.6 6.2 20.6 8 19.8 10 C18.8 10 18 9 17.6 8 Z'),
      path(
        'fur-red',
        'M17.6 5.4 C18.6 3.8 20.6 3.4 22 4.2 L25.8 6.6 C25 7.4 23.4 7.6 21.6 8 C19.8 8.2 18.2 7.4 17.6 5.4 Z',
      ),
      path('fur-red', 'M19.2 4.4 L19.6 1.2 L21.4 3.8 Z'),
      path('fur-red', 'M20.6 3.9 L21.6 1 L22.6 4.2 Z'),
      path('fur-pale', 'M22 6.8 L25.8 6.6 C25 7.4 23.4 7.6 21.6 8 Z'),
      circle('eye', 25.5, 6.6, 0.35),
      circle('eye', 21.6, 5.4, 0.4),
    ],
  },
  roeDeer: {
    width: 22,
    height: 26,
    parts: [
      ...legs('fur-fawn', 26, [
        [4.4, 14, 1.2],
        [6.2, 14.5, 1.1],
        [13.6, 14, 1.2],
        [15.2, 14.5, 1.1],
      ]),
      ellipse('fur-fawn', 10, 12.5, 7, 3.6),
      ellipse('fur-pale', 3.6, 12, 1.3, 2),
      path('fur-fawn', 'M14 11 L16.4 4.4 L19 5.2 L17.4 12.4 Z'),
      path('fur-fawn', 'M16.2 4.6 C17.4 3.2 19.6 3.4 21.8 5.4 C21.2 6.4 19.6 6.6 17.6 6.4 Z'),
      path('fur-fawn', 'M16.8 4.2 L15.2 1.8 L17.8 3.2 Z'),
      // A roebuck carries short antlers: only some of them (fauna.ts).
      { ...line('horn', 'M17.6 3.4 L17.4 0.6 M17.5 1.9 L18.5 1.1', 0.6), rare: true },
      circle('eye', 21.5, 5.6, 0.4),
      circle('eye', 18.6, 4.7, 0.4),
    ],
  },
  wolf: {
    width: 26,
    height: 16,
    parts: [
      path('fur-grey', 'M5 7.4 C2.6 8.4 1 10.6 0.6 12.6 C2.4 12 4 10.8 5.6 9.4 Z'),
      ...legs('fur-dark', 16, [
        [8.4, 10, 1.4],
        [18, 10, 1.4],
      ]),
      ...legs('fur-grey', 16, [
        [6.4, 9.6, 1.5],
        [16, 9.6, 1.5],
      ]),
      ellipse('fur-grey', 12.5, 8, 7.6, 3.4),
      path('fur-grey', 'M17.4 5.2 C19.4 4.6 21 6.4 21 9 C20 10.4 18.4 10.6 17 10 Z'),
      path(
        'fur-grey',
        'M18.6 4.6 C19.8 3.4 22 3.6 23 4.6 L25.8 6.8 C25.4 7.6 24 8 22.2 8.2 C20.6 8.2 19.2 7 18.6 4.6 Z',
      ),
      path('fur-dark', 'M21 3.6 L21.8 0.9 L22.6 4 Z'),
      path('fur-grey', 'M19.6 4 L20 0.8 L21.6 3.6 Z'),
      path('fur-pale', 'M22.4 7 L25.8 6.8 C25.4 7.6 24 8 22.2 8.2 Z'),
      circle('eye', 21.8, 5.4, 0.4),
      circle('eye', 25.6, 6.8, 0.35),
    ],
  },
  beaver: {
    width: 16,
    height: 9,
    parts: [
      ellipse('fur-dark', 2.4, 7.8, 2.3, 1),
      ellipse('fur-brown', 8.4, 5.6, 5, 3.3),
      ellipse('fur-brown', 13, 5, 2.6, 2.2),
      circle('fur-dark', 12.2, 3.2, 0.6),
      ...legs('fur-dark', 9, [
        [6, 8, 1.6],
        [11, 7.8, 1.4],
      ]),
      circle('eye', 13.6, 4.4, 0.35),
      circle('eye', 15.3, 5, 0.35),
    ],
  },
  heron: {
    width: 14,
    height: 28,
    parts: [
      ...legs('beak', 28, [
        [5.4, 17, 0.7],
        [7, 17, 0.7],
      ]),
      path(
        'heron',
        'M2.6 12.4 C2.4 9.6 5.4 8.4 8.6 9.4 C10.4 10.4 10.4 14 8.6 16.4 C7.2 18 4.8 18.2 3.6 16.8 C2.8 15.8 2.6 14 2.6 12.4 Z',
      ),
      path('feather-dark', 'M3 13.4 L0.6 15.6 L3.4 15.4 Z'),
      path('feather-dark', 'M3.6 11.2 C5.6 10.6 8 11.2 9 12.8 C7 13 5 12.8 3.6 11.2 Z'),
      path(
        'fur-pale',
        'M8.2 10 C10.4 8.6 8.6 6.4 9 4.2 C9.4 2.6 10.6 2 11.6 2.4 L11.6 3.8 C10.8 4.2 10.4 5.6 10.8 7.2 C11.4 9.4 10.6 10.8 9.4 11.6 Z',
      ),
      ellipse('fur-pale', 10.8, 2.8, 1.3, 1),
      line('horn', 'M10.2 2.2 L7.4 1.8', 0.5),
      path('beak', 'M11.8 2.4 L14 3 L11.8 3.4 Z'),
      circle('eye', 11.1, 2.6, 0.25),
    ],
  },
  chamois: {
    width: 14,
    height: 12,
    parts: [
      ...legs('fur-dark', 12, [
        [2.6, 6.6, 0.9],
        [4, 7, 0.9],
        [8.6, 6.6, 0.9],
        [10, 7, 0.9],
      ]),
      ellipse('fur-fawn', 6.6, 6, 4.8, 2.4),
      path('fur-fawn', 'M9.4 5.6 L11 2.6 L13 3.4 L11.6 6.8 Z'),
      path('fur-pale', 'M10.8 2.6 C11.6 2 12.8 2.2 13.8 3.8 C13.2 4.4 12.2 4.4 11.4 4 Z'),
      line('horn', 'M11.6 2.4 C11.4 0.8 12.2 0.2 12.8 1', 0.5),
      circle('eye', 12.4, 3.1, 0.3),
    ],
  },
  squirrel: {
    width: 12,
    height: 12,
    parts: [
      path(
        'fur-red',
        'M5.4 11.6 C1.6 11.4 0.2 8 0.6 5 C1 2.2 3.2 0.6 5 1.6 C5.6 2 5.4 3 4.6 3.4 C3.4 4.2 3.2 6.4 4.2 8 C5 9.2 6 10.4 5.4 11.6 Z',
      ),
      ellipse('fur-red', 7.6, 8.4, 2.6, 3.4),
      ellipse('fur-pale', 8.6, 8.8, 1.1, 2.2),
      circle('fur-red', 8.6, 4.4, 2),
      path('fur-red', 'M7.6 2.8 L7.6 0.6 L8.8 2.4 Z'),
      circle('fur-brown', 10.2, 7, 0.7),
      ellipse('fur-red', 8.4, 11.5, 1.6, 0.5),
      circle('eye', 9.4, 4, 0.35),
    ],
  },
  tit: {
    width: 10,
    height: 7,
    parts: [
      path('feather-blue', 'M2.6 4.4 L0.2 5.2 L0.4 6 L2.8 5.4 Z'),
      ellipse('tit-yellow', 5, 4.6, 2.8, 1.7),
      path('feather-blue', 'M3.6 4 C3.4 2 3.8 0.6 4.6 0.2 C5.4 1 6.2 2.6 6.4 4 Z'),
      circle('feather-dark', 8, 3.8, 1.4),
      circle('fur-pale', 8.3, 4.1, 0.65),
      path('feather-dark', 'M9.3 3.6 L10 3.9 L9.3 4.2 Z'),
    ],
  },
  jay: {
    width: 14,
    height: 9,
    parts: [
      path('feather-dark', 'M3.4 5.2 L0.2 6 L0.4 7.4 L3.6 6.6 Z'),
      ellipse('jay', 7, 5.6, 4.2, 2.1),
      ellipse('fur-pale', 3.6, 5.8, 1, 0.9),
      path('jay', 'M4.6 5 C4.6 2.6 6.8 0.6 9.6 0.2 C9 1.8 8.6 3.6 8.4 5.4 Z'),
      path('feather-blue', 'M7.4 3.2 L9.2 1.4 L8.8 3.6 Z'),
      circle('jay', 11.2, 4.6, 1.8),
      path('feather-dark', 'M11.4 5.4 L12.4 6 L11 6.1 Z'),
      path('feather-dark', 'M12.8 4.2 L14 4.7 L12.8 5.2 Z'),
      circle('eye', 11.8, 4.2, 0.35),
    ],
  },
  woodpecker: {
    width: 12,
    height: 8,
    parts: [
      path('feather-dark', 'M2.6 4.6 L0.2 5.2 L2.8 5.8 Z'),
      ellipse('feather-dark', 5.6, 5, 3.4, 1.7),
      path('fur-pale', 'M3.6 5.8 C5 6.8 7.4 6.6 8.6 5.6 C7.4 6 5 6.2 3.6 5.8 Z'),
      ellipse('woodpecker-red', 3.4, 5.8, 0.8, 0.5),
      path('feather-dark', 'M4.2 4.6 C4.4 2.4 5.6 0.6 6.6 0.2 C7 1.6 7.2 3.2 7.2 4.6 Z'),
      circle('fur-pale', 5.8, 2.4, 0.35),
      circle('fur-pale', 6.4, 3.6, 0.35),
      circle('fur-pale', 9.4, 4.4, 1.4),
      path('woodpecker-red', 'M8.2 3.8 C8.6 2.9 9.8 2.8 10.4 3.4 C9.6 3.4 8.9 3.6 8.2 3.8 Z'),
      path('feather-dark', 'M10.6 4.1 L12 4.4 L10.6 4.8 Z'),
    ],
  },
  tawnyOwl: {
    width: 18,
    height: 9,
    parts: [
      path('owl', 'M9 4.4 C6.4 2.4 2.6 2.4 0.2 4.4 C1.6 5.2 4.6 6.2 8 6.8 Z'),
      path('owl', 'M9 4.4 C11.6 2.4 15.4 2.4 17.8 4.4 C16.4 5.2 13.4 6.2 10 6.8 Z'),
      path('fur-dark', 'M1.6 4.4 C3.6 3.8 6 3.9 8 5 C6 4.6 3.6 4.4 1.6 4.4 Z'),
      path('fur-dark', 'M16.4 4.4 C14.4 3.8 12 3.9 10 5 C12 4.6 14.4 4.4 16.4 4.4 Z'),
      ellipse('owl', 9, 5.6, 2.2, 3),
      circle('owl', 9, 2.6, 2.2),
      ellipse('fur-pale', 9, 2.8, 1.6, 1.3),
      circle('eye', 8.4, 2.7, 0.4),
      circle('eye', 9.6, 2.7, 0.4),
    ],
  },
  bee: {
    width: 6,
    height: 4.4,
    parts: [
      ellipse('insect-wing', 2.4, 1.2, 1.1, 0.8),
      ellipse('bee', 2.8, 2.9, 2.2, 1.3),
      {
        paint: 'feather-dark',
        tag: 'rect',
        attributes: { x: 1.8, y: 1.8, width: 0.5, height: 2.2 },
      },
      { paint: 'feather-dark', tag: 'rect', attributes: { x: 3, y: 1.7, width: 0.5, height: 2.4 } },
      ellipse('insect-wing', 3.4, 1, 1, 0.7),
      circle('feather-dark', 5.1, 2.8, 0.8),
    ],
  },
  butterfly: {
    width: 8,
    height: 7,
    parts: [
      path('butterfly', 'M4 3.4 C3 0.8 0.6 0.2 0.4 1.6 C0.2 3 2 3.8 4 3.4 Z'),
      path('butterfly', 'M4 3.4 C5 0.8 7.4 0.2 7.6 1.6 C7.8 3 6 3.8 4 3.4 Z'),
      path('butterfly', 'M4 3.6 C2.6 4 1.4 5.6 2.2 6.6 C3 7 3.8 5.6 4 3.6 Z'),
      path('butterfly', 'M4 3.6 C5.4 4 6.6 5.6 5.8 6.6 C5 7 4.2 5.6 4 3.6 Z'),
      circle('feather-dark', 1.6, 1.8, 0.4),
      circle('feather-dark', 6.4, 1.8, 0.4),
      { paint: 'feather-dark', tag: 'rect', attributes: { x: 3.7, y: 1.6, width: 0.6, height: 4 } },
    ],
  },
  firefly: {
    width: 4,
    height: 4,
    parts: [circle('firefly-glow', 2, 2, 2), circle('firefly', 2, 2, 0.7)],
  },
  whiteStag: {
    width: 26,
    height: 34,
    parts: [
      ellipse('stag-glow', 13, 18, 12.8, 15.6),
      ...legs('stag', 34, [
        [5.4, 19, 1.4],
        [7.6, 19.6, 1.3],
        [15.4, 19, 1.4],
        [17.4, 19.6, 1.3],
      ]),
      ellipse('stag', 11.6, 17.4, 8, 4),
      path('stag', 'M3.8 16 L2.6 17.6 L4 18 Z'),
      path('stag', 'M16.4 15.8 L19.4 9.4 L22.2 10.4 L19.6 18 Z'),
      path('stag', 'M19 9.6 C20.6 8 23.4 8.4 25.6 10.8 C24.8 11.8 22.6 11.8 19.8 11.4 Z'),
      path('stag', 'M19.6 9.2 L17.6 7.6 L20.4 8.4 Z'),
      line(
        'antler',
        'M20.2 8.6 C19.4 6 19.8 3.6 21 1.2 M19.9 5.6 L17.6 4 M20.3 3.6 L22.4 2.4',
        0.7,
      ),
      line('antler', 'M21.4 8.8 C22.4 6.4 23.6 5 25.4 4 M23.1 6 L23.4 3.6', 0.7),
      circle('eye', 22, 9.7, 0.4),
    ],
  },
};
