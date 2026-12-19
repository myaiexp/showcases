// Palette Lab model: control points in HCL, interpolation space, the d3 scale
import * as d3 from 'd3';

export type Space = 'RGB' | 'HSL' | 'Lab' | 'HCL' | 'Cubehelix';
export const SPACES: readonly Space[] = ['RGB', 'HSL', 'Lab', 'HCL', 'Cubehelix'];
/** Two-point and three-point sequential scales, and a three-point diverging one. */
export type Shape = 'seq2' | 'seq3' | 'div';

export interface Hcl {
  h: number;
  c: number;
  l: number;
}

export interface Palette {
  shape: Shape;
  points: Hcl[];
  space: Space;
  /** Gamma for RGB interpolation (ignored by the other spaces). */
  gamma: number;
}

/** What the lab is editing: the palette and which control point is selected. */
export interface Lab {
  palette: Palette;
  sel: number;
}

/** Chroma at the rim of the editor's disc. */
export const CMAX = 130;

export const toColor = (p: Hcl): d3.HCLColor => d3.hcl(p.h, p.c, p.l);
export const inGamut = (p: Hcl): boolean => toColor(p).displayable();
/** The hex the scale really uses: out-of-gamut points are clamped by `formatHex`. */
export const hexOf = (p: Hcl): string => toColor(p).formatHex();

export function fromColor(css: string): Hcl {
  const c = d3.hcl(css);
  return { h: Number.isNaN(c.h) ? 0 : c.h, c: Number.isNaN(c.c) ? 0 : c.c, l: c.l };
}

export function withPoint(p: Palette, i: number, patch: Partial<Hcl>): Palette {
  return { ...p, points: p.points.map((q, k) => (k === i ? { ...q, ...patch } : q)) };
}

/** Changes the number of points: two to three inserts the Lab midpoint, three to two drops the middle one. */
export function withShape(p: Palette, shape: Shape): Palette {
  const [a, b] = [p.points[0], p.points[p.points.length - 1]];
  if (!a || !b) return p;
  if (shape === 'seq2') return { ...p, shape, points: [a, b] };
  if (p.points.length === 3) return { ...p, shape };
  return { ...p, shape, points: [a, fromColor(d3.interpolateLab(hexOf(a), hexOf(b))(0.5)), b] };
}

type Mixer = (a: string, b: string) => (t: number) => string;

export function mixer(space: Space, gamma: number): Mixer {
  switch (space) {
    case 'RGB':
      return d3.interpolateRgb.gamma(gamma);
    case 'HSL':
      return d3.interpolateHsl;
    case 'Lab':
      return d3.interpolateLab;
    case 'HCL':
      return d3.interpolateHcl;
    case 'Cubehelix':
      return d3.interpolateCubehelix;
  }
}

export const colorsOf = (p: Palette): string[] => p.points.map(hexOf);

/** The palette as a function of t in [0, 1]: a sequential scale, or a diverging one centred on 0.5. */
export function scaleOf(p: Palette): (t: number) => string {
  const interp = d3.piecewise(mixer(p.space, p.gamma), colorsOf(p));
  if (p.shape === 'div') {
    const s = d3.scaleDiverging(interp).domain([-1, 0, 1]);
    return (t) => s(2 * t - 1);
  }
  return d3.scaleSequential(interp).domain([0, 1]);
}

export interface Ramp {
  /** `n` CSS colours along the scale. */
  css: string[];
  /** The same as r, g, b triples. */
  rgb: Uint8ClampedArray;
}

export function buildRamp(f: (t: number) => string, n = 256): Ramp {
  const css = Array.from({ length: n }, (_, i) => d3.rgb(f(i / (n - 1))).toString());
  const rgb = new Uint8ClampedArray(n * 3);
  css.forEach((c, i) => {
    const k = d3.rgb(c);
    rgb.set([k.r, k.g, k.b], i * 3);
  });
  return { css, rgb };
}

const FN: Record<Space, string> = {
  RGB: 'd3.interpolateRgb',
  HSL: 'd3.interpolateHsl',
  Lab: 'd3.interpolateLab',
  HCL: 'd3.interpolateHcl',
  Cubehelix: 'd3.interpolateCubehelix',
};

/** The scale as d3 code a reader can paste. */
export function codeText(p: Palette): string {
  const fn = p.space === 'RGB' && p.gamma !== 1 ? `d3.interpolateRgb.gamma(${p.gamma})` : FN[p.space];
  const colors = colorsOf(p).map((c) => `"${c}"`).join(', ');
  const piece = `  d3.piecewise(${fn}, [\n    ${colors}\n  ])`;
  return p.shape === 'div'
    ? `d3.scaleDiverging(\n${piece}\n).domain([-1, 0, 1])`
    : `d3.scaleSequential(\n${piece}\n)`;
}

/** hsl-ish readout: the point's H, C and L as rounded integers. */
export const readout = (p: Hcl): string => `H${Math.round(p.h)} C${Math.round(p.c)} L${Math.round(p.l)}`;
