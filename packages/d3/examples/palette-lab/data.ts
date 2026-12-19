// Palette Lab: presets sampled from d3-scale-chromatic, and the piece's copy
import * as d3 from 'd3';
import { fromColor, type Palette, type Shape, type Space } from './scale.ts';

export interface Preset {
  name: string;
  shape: Shape;
  space: Space;
  interpolator: (t: number) => string;
}

/** Each preset is a d3-scale-chromatic scheme sampled at two or three points: a starting point, not the scheme itself. */
export const PRESETS: readonly Preset[] = [
  { name: 'Viridis', shape: 'seq3', space: 'Lab', interpolator: d3.interpolateViridis },
  { name: 'Blues', shape: 'seq2', space: 'Lab', interpolator: d3.interpolateBlues },
  { name: 'YlOrRd', shape: 'seq3', space: 'Lab', interpolator: d3.interpolateYlOrRd },
  { name: 'RdBu', shape: 'div', space: 'Lab', interpolator: d3.interpolateRdBu },
  { name: 'PuOr', shape: 'div', space: 'Lab', interpolator: d3.interpolatePuOr },
  { name: 'Turbo', shape: 'seq3', space: 'Lab', interpolator: d3.interpolateTurbo },
];

export function fromPreset(pr: Preset): Palette {
  const n = pr.shape === 'seq2' ? 2 : 3;
  return { shape: pr.shape, space: pr.space, gamma: 1, points: d3.quantize(pr.interpolator, n).map(fromColor) };
}

export const COPY = {
  title: 'Palette Lab',
  lede: 'Drag the control points and watch what the ramp does to lightness.',
  from: 'Starting from',
  editor: 'Hue and chroma at lightness',
  editorHint: 'Drag a point on the disc or the rail. Dimmed areas cannot be shown on a screen.',
  ramp: 'The ramp',
  chart: 'Lightness (Lab L*) along the ramp',
  vision: 'Colour-vision preview',
  contrast: 'Contrast with the background (WCAG)',
  map: 'A made-up field: latitude plus noise, not data',
  volcano: 'Maunga Whau, heights on the same scale',
  code: 'The scale as d3 code',
} as const;

export const SPACE_NOTES: Record<Space, string> = {
  RGB: 'Mixes screen channels directly, so the middle goes muddy.',
  HSL: 'Hue wheel steps: bright but uneven in lightness.',
  Lab: 'Perceptual mixing: lightness changes evenly, hue takes the short way through grey.',
  HCL: 'Perceptual mixing that keeps chroma and turns through the hues.',
  Cubehelix: 'A helix through the colour cube that keeps lightness rising.',
};
