// Gallery order: showcases, then docs section, then the package's lead examples, then title
import { describe, expect, it } from 'vitest';
import { sortExamples } from './example-order.ts';

const ex = (slug: string, title: string, section: string) => ({ slug, title, section });

describe('sortExamples', () => {
  const entries = [
    ex('chrome-logo', 'Chrome logo', 'Highlights'),
    ex('mesh', 'Mesh gradient', 'Gradients'),
    ex('landing-hero', 'Landing page hero', 'Highlights'),
    ex('aurora', 'Aurora', 'Gradients'),
    ex('sunrise', 'Sunrise title', 'Highlights'),
  ];
  const slugs = (pkg: { sections: readonly string[]; lead?: readonly string[] }) =>
    sortExamples(pkg, entries).map((e) => e.slug);

  it('orders by section, then title, when the package names no lead', () => {
    expect(slugs({ sections: ['Highlights', 'Gradients'] })).toEqual([
      'chrome-logo',
      'landing-hero',
      'sunrise',
      'aurora',
      'mesh',
    ]);
  });

  it('opens each section on its lead examples, in lead order', () => {
    expect(slugs({ sections: ['Highlights', 'Gradients'], lead: ['mesh', 'sunrise', 'landing-hero'] })).toEqual([
      'sunrise',
      'landing-hero',
      'chrome-logo',
      'mesh',
      'aurora',
    ]);
  });

  it('never lets a lead example jump out of its section', () => {
    expect(slugs({ sections: ['Highlights', 'Gradients'], lead: ['aurora'] })[0]).toBe('chrome-logo');
  });

  it('puts showcases ahead of every docs section, lead order applying within them', () => {
    const withShowcases = [
      ...entries,
      ex('stacker', 'Stacker', 'Showcases'),
      ex('city', 'City', 'Showcases'),
    ];
    const order = (lead?: readonly string[]) =>
      sortExamples({ sections: ['Gradients', 'Highlights'], lead }, withShowcases).map((e) => e.slug);
    expect(order().slice(0, 3)).toEqual(['city', 'stacker', 'aurora']);
    expect(order(['stacker']).slice(0, 2)).toEqual(['stacker', 'city']);
  });

  it('puts a section missing from the list last', () => {
    expect(slugs({ sections: ['Gradients'] }).slice(-3)).toEqual(['chrome-logo', 'landing-hero', 'sunrise']);
  });
});
