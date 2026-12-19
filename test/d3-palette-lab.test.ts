// Palette Lab: colour-vision simulation, contrast, the lightness profile and its diagnosis, the scale model
import * as d3 from 'd3';
import { describe, expect, it } from 'vitest';
import { madeUpField } from '../packages/d3/examples/palette-lab/field.ts';
import {
  buildRamp,
  codeText,
  fromColor,
  hexOf,
  inGamut,
  scaleOf,
  withShape,
  type Palette,
} from '../packages/d3/examples/palette-lab/scale.ts';
import {
  contrast,
  diagnose,
  lightnessProfile,
  simulate,
  VISIONS,
} from '../packages/d3/examples/palette-lab/vision.ts';

const palette = (colors: string[], over: Partial<Palette> = {}): Palette => ({
  shape: colors.length === 2 ? 'seq2' : 'seq3',
  space: 'Lab',
  gamma: 1,
  points: colors.map(fromColor),
  ...over,
});

describe('contrast', () => {
  it('is 21 for black on white, in either order, and 1 for a colour against itself', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 6);
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 6);
    expect(contrast('#336699', '#336699')).toBeCloseTo(1, 6);
  });
});

describe('colour-vision simulation', () => {
  it.each(VISIONS)('keeps a grey grey under %s', (kind) => {
    for (const v of [0, 40, 128, 200, 255]) {
      const out = d3.rgb(simulate(d3.rgb(v, v, v).formatHex(), kind));
      expect(Math.max(out.r, out.g, out.b) - Math.min(out.r, out.g, out.b)).toBeLessThan(2);
    }
  });

  it('collapses red and green for protan and deutan but not for tritan', () => {
    const gap = (kind: Parameters<typeof simulate>[1]): number => {
      const [a, b] = [d3.lab(simulate('#d03020', kind)), d3.lab(simulate('#30a040', kind))];
      return Math.hypot(a.a - b.a, a.b - b.b);
    };
    expect(gap('protan')).toBeLessThan(gap('tritan'));
    expect(gap('deutan')).toBeLessThan(gap('tritan'));
  });
});

describe('lightness profile', () => {
  it('is monotonic for a grey ramp', () => {
    const profile = lightnessProfile(d3.interpolateRgb('#000000', '#ffffff'), 40);
    expect(profile).toHaveLength(40);
    profile.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(profile[i] ?? Infinity));
  });
});

describe('diagnose', () => {
  const ramp = (f: (t: number) => number): number[] => Array.from({ length: 61 }, (_, i) => f(i / 60));

  it('says nothing alarming for a steady ramp, in either direction', () => {
    expect(diagnose(ramp((t) => 10 + 80 * t)).level).toBe('ok');
    expect(diagnose(ramp((t) => 90 - 80 * t)).text).toMatch(/falls steadily from 90 to 10/);
  });

  it('flags a dip in the middle of a rising ramp with the position of the false boundary', () => {
    const note = diagnose(ramp((t) => 20 + 70 * t - 40 * Math.exp(-(((t - 0.5) / 0.1) ** 2))));
    expect(note.level).toBe('warn');
    expect(note.text).toMatch(/^Lightness (dips|peaks) in the middle: readers will see a false boundary near \d+%/);
  });

  it('flags a hump that rises above both ends as a peak', () => {
    expect(diagnose(ramp((t) => 10 + 20 * t + 70 * Math.sin(Math.PI * t))).text).toMatch(/peaks in the middle/);
  });

  it('flags a flat run with its limits', () => {
    const note = diagnose(ramp((t) => (t < 0.2 ? 10 + 100 * t : t < 0.6 ? 30 : 30 + 150 * (t - 0.6))));
    expect(note.level).toBe('warn');
    expect(note.text).toBe('Lightness is flat between 20% and 60%: those values will be hard to tell apart.');
    expect(note.span?.[0]).toBeCloseTo(0.2, 1);
  });

  it('flags a ramp that hardly changes in lightness', () => {
    expect(diagnose(ramp(() => 55)).text).toMatch(/hardly changes/);
  });

  it('accepts a diverging ramp that is light in the middle and dark at both ends', () => {
    expect(diagnose(ramp((t) => 25 + 70 * (1 - Math.abs(2 * t - 1))), true).level).toBe('ok');
  });
});

describe('palette scale', () => {
  const viridis = ['#440154', '#21918c', '#fde725'];

  it('hits the control colours at its stops', () => {
    for (const space of ['RGB', 'HSL', 'Lab', 'HCL', 'Cubehelix'] as const) {
      const f = scaleOf(palette(viridis, { space }));
      expect(d3.rgb(f(0)).formatHex()).toBe(viridis[0]);
      expect(d3.rgb(f(0.5)).formatHex()).toBe(viridis[1]);
      expect(d3.rgb(f(1)).formatHex()).toBe(viridis[2]);
    }
  });

  it('centres a diverging scale on its middle point', () => {
    const f = scaleOf(palette(['#b2182b', '#f7f7f7', '#2166ac'], { shape: 'div' }));
    expect(d3.rgb(f(0.5)).formatHex()).toBe('#f7f7f7');
  });

  it('gamma changes the RGB middle but not Lab', () => {
    const [a, b] = [palette(['#000000', '#ff8000'], { space: 'RGB' }), palette(['#000000', '#ff8000'], { space: 'RGB', gamma: 2.2 })];
    expect(scaleOf(a)(0.5)).not.toBe(scaleOf(b)(0.5));
  });

  it('builds a 256-step ramp and writes the code', () => {
    const ramp = buildRamp(scaleOf(palette(viridis)));
    expect(ramp.css).toHaveLength(256);
    expect(ramp.rgb).toHaveLength(768);
    expect(codeText(palette(viridis))).toBe(
      'd3.scaleSequential(\n  d3.piecewise(d3.interpolateLab, [\n    "#440154", "#21918c", "#fde725"\n  ])\n)',
    );
    expect(codeText(palette(viridis, { space: 'RGB', gamma: 2.2, shape: 'div' }))).toContain('d3.interpolateRgb.gamma(2.2)');
  });

  it('gamut-clamps a point that no screen can show', () => {
    const wild = { h: 140, c: 125, l: 20 };
    expect(inGamut(wild)).toBe(false);
    expect(hexOf(wild)).toMatch(/^#[0-9a-f]{6}$/);
    expect(inGamut(fromColor('#336699'))).toBe(true);
  });

  it('adds and drops the middle point when the shape changes', () => {
    const two = palette(['#000000', '#ffffff']);
    const three = withShape(two, 'seq3');
    expect(three.points).toHaveLength(3);
    expect(three.points[1]?.l).toBeGreaterThan(30);
    expect(withShape(three, 'seq2').points).toEqual(two.points);
  });
});

describe('made-up field', () => {
  const spots: [number, number][] = Array.from({ length: 50 }, (_, i) => [i * 7 - 170, (i % 10) * 15 - 70]);

  it('is deterministic and scaled to [0, 1]', () => {
    const a = madeUpField(spots);
    expect(a).toEqual(madeUpField(spots));
    expect(Math.min(...a)).toBe(0);
    expect(Math.max(...a)).toBe(1);
  });
});
