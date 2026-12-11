import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLANT_IDS } from '../../data/plants';
import { BACKDROP_PAINTS, PAINTS, SHAPES, STROKE_PAINTS } from './shapes';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
const shapes = Object.entries(SHAPES);

describe('band shapes', () => {
  it('draws every plantation, and a sprout for the seedlings', () => {
    expect(Object.keys(SHAPES).sort()).toEqual([...PLANT_IDS, 'sprout'].sort());
  });

  it('colours every paint in the stylesheet', () => {
    for (const paint of [...PAINTS, ...BACKDROP_PAINTS]) {
      expect(css, paint).toMatch(new RegExp(`\\.b-${paint}[\\s,{]`));
    }
  });

  it('keeps the dead limb of the venerable oak for a few of them', () => {
    const rare = shapes.flatMap(([id, shape]) =>
      shape.parts.filter((part) => part.rare === true).map(() => id),
    );
    expect(rare).toEqual(['venerable']);
    expect(css).toMatch(/\.band-rare-part\s*\{/);
    expect(css).toMatch(/\.band-rare\s*\{/);
  });

  it('uses every paint, and gives every open line a width', () => {
    const used = new Set(shapes.flatMap(([, shape]) => shape.parts.map((part) => part.paint)));
    expect([...used].sort()).toEqual([...PAINTS].sort());
    for (const [id, shape] of shapes) {
      for (const part of shape.parts) {
        expect(part.attributes['stroke-width'] !== undefined, `${id} ${part.paint}`).toBe(
          STROKE_PAINTS.includes(part.paint),
        );
      }
    }
  });

  it('keeps round parts inside their drawing', () => {
    for (const [id, { width, height, parts }] of shapes) {
      for (const { tag, attributes } of parts) {
        const n = (name: string): number => Number(attributes[name]);
        const box =
          tag === 'circle'
            ? [n('cx') - n('r'), n('cy') - n('r'), n('cx') + n('r'), n('cy') + n('r')]
            : tag === 'ellipse'
              ? [n('cx') - n('rx'), n('cy') - n('ry'), n('cx') + n('rx'), n('cy') + n('ry')]
              : tag === 'rect'
                ? [n('x'), n('y'), n('x') + n('width'), n('y') + n('height')]
                : [0, 0, 0, 0];
        const [left, top, right, bottom] = box as [number, number, number, number];
        expect(left, id).toBeGreaterThanOrEqual(0);
        expect(top, id).toBeGreaterThanOrEqual(0);
        expect(right, id).toBeLessThanOrEqual(width);
        expect(bottom, id).toBeLessThanOrEqual(height);
      }
    }
  });
});
