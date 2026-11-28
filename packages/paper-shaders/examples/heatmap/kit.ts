// Heatmap presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  ShaderFitOptions,
  heatmapFragmentShader,
  type HeatmapParams,
  type HeatmapUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { heatmapFragmentShader };
export const MIPMAPS: string[] | undefined = ['u_image'];

// The presets of heatmapPresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<HeatmapParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 0.75, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, contour: 0.5, angle: 0, noise: 0, innerGlow: 0.5, outerGlow: 0.5,
      colorBack: '#000000', colors: ['#11206a', '#1f3ba2', '#2f63e7', '#6bd7ff', '#ffe679', '#ff991e', '#ff4c00'],
    },
  },
  {
    name: 'Sepia',
    params: {
      fit: 'contain', scale: 0.75, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0.5, frame: 0, contour: 0.5, angle: 0, noise: 0.75, innerGlow: 0.5, outerGlow: 0.5,
      colorBack: '#000000', colors: ['#997F45', '#ffffff'],
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/heatmap-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colors', kind: 'colors', max: 10 },
  { key: 'colorBack', kind: 'colour' },
  { key: 'contour', kind: 'range', min: 0, max: 1 },
  { key: 'angle', kind: 'range', min: 0, max: 360 },
  { key: 'noise', kind: 'range', min: 0, max: 1 },
  { key: 'innerGlow', kind: 'range', min: 0, max: 1 },
  { key: 'outerGlow', kind: 'range', min: 0, max: 1 },
  { key: 'speed', kind: 'range', min: -2, max: 4 },
  { key: 'scale', kind: 'range', min: 0.1, max: 4 },
  { key: 'rotation', kind: 'range', min: 0, max: 360 },
  { key: 'offsetX', kind: 'range', min: -1, max: 1 },
  { key: 'offsetY', kind: 'range', min: -1, max: 1 },
  { key: 'fit', kind: 'select', options: ['contain', 'cover'] },
  { key: 'originX', kind: 'range', min: 0, max: 1 },
  { key: 'originY', kind: 'range', min: 0, max: 1 },
];

export function uniformsOf(p: Params, image: HTMLImageElement) {
  const {
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, contour, angle, noise,
    innerGlow, outerGlow, colorBack, colors,
  } = p;
  return {
    u_image: image,
    u_contour: contour,
    u_angle: angle,
    u_noise: noise,
    u_innerGlow: innerGlow,
    u_outerGlow: outerGlow,
    u_colorBack: getShaderColorFromString(colorBack),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_fit: ShaderFitOptions[fit],
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_rotation: rotation,
    u_scale: scale,
    u_worldHeight: worldHeight,
    u_worldWidth: worldWidth,
  } satisfies HeatmapUniforms;
}
