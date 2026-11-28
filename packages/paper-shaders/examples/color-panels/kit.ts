// ColorPanels presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  ShaderFitOptions,
  colorPanelsFragmentShader,
  type ColorPanelsParams,
  type ColorPanelsUniforms,
  type ShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { colorPanelsFragmentShader };
export const MIPMAPS: string[] | undefined = undefined;

// The presets of colorPanelsPresets, sizing included, as the docs ship them.
export const PRESETS: ShaderPreset<ColorPanelsParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 0.8, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0.5, frame: 0,
      colors: ['#ff9d00', '#fd4f30', '#809bff', '#6d2eff', '#333aff', '#f15cff', '#ffd557'], colorBack: '#000000',
      angle1: 0, angle2: 0, length: 1.1, edges: false, blur: 0, fadeIn: 1, fadeOut: 0.3, gradient: 0, density: 3,
    },
  },
  {
    name: 'Glass',
    params: {
      fit: 'contain', scale: 1, rotation: 112, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colors: ['#00cfff', '#ff2d55', '#34c759', '#af52de'],
      colorBack: '#ffffff00', angle1: 0.3, angle2: 0.3, length: 1, edges: true, blur: 0.25, fadeIn: 0.85,
      fadeOut: 0.3, gradient: 0, density: 1.6,
    },
  },
  {
    name: 'Gradient',
    params: {
      fit: 'contain', scale: 1.72, rotation: 270, offsetX: 0.18, offsetY: 0, originX: 0.5, originY: 0.5,
      worldWidth: 0, worldHeight: 0, speed: 0.5, frame: 0,
      colors: ['#f2ff00', '#00000000', '#00000000', '#5a0283', '#005eff'], colorBack: '#8ffff2', angle1: 0.4,
      angle2: 0.4, length: 3, edges: false, blur: 0.5, fadeIn: 1, fadeOut: 0.39, gradient: 0.78, density: 1.65,
    },
  },
  {
    name: 'Opening',
    params: {
      fit: 'contain', scale: 2.32, rotation: 360, offsetX: -0.3, offsetY: 0.6, originX: 0.5, originY: 0.5,
      worldWidth: 0, worldHeight: 0, speed: 2, frame: 0, colors: ['#00ffff'], colorBack: '#570044', angle1: -1,
      angle2: -1, length: 0.52, edges: false, blur: 0, fadeIn: 0, fadeOut: 1, gradient: 0, density: 2.21,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/color-panels-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colors', kind: 'colors', max: 7 },
  { key: 'colorBack', kind: 'colour' },
  { key: 'density', kind: 'range', min: 0.25, max: 7 },
  { key: 'angle1', kind: 'range', min: -1, max: 1 },
  { key: 'angle2', kind: 'range', min: -1, max: 1 },
  { key: 'length', kind: 'range', min: 0, max: 3 },
  { key: 'edges', kind: 'toggle' },
  { key: 'blur', kind: 'range', min: 0, max: 0.5 },
  { key: 'fadeIn', kind: 'range', min: 0, max: 1 },
  { key: 'fadeOut', kind: 'range', min: 0, max: 1 },
  { key: 'gradient', kind: 'range', min: 0, max: 1 },
  { key: 'speed', kind: 'range', min: -2, max: 4 },
  { key: 'scale', kind: 'range', min: 0.01, max: 4 },
  { key: 'rotation', kind: 'range', min: 0, max: 360 },
  { key: 'offsetX', kind: 'range', min: -1, max: 1 },
  { key: 'offsetY', kind: 'range', min: -1, max: 1 },
  { key: 'fit', kind: 'select', options: ['contain', 'cover'] },
  { key: 'originX', kind: 'range', min: 0, max: 1 },
  { key: 'originY', kind: 'range', min: 0, max: 1 },
];

export function uniformsOf(p: Params) {
  const {
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colors, colorBack, angle1,
    angle2, length, edges, blur, fadeIn, fadeOut, gradient, density,
  } = p;
  return {
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_colorBack: getShaderColorFromString(colorBack),
    u_angle1: angle1,
    u_angle2: angle2,
    u_length: length,
    u_edges: edges,
    u_blur: blur,
    u_fadeIn: fadeIn,
    u_fadeOut: fadeOut,
    u_density: density,
    u_gradient: gradient,
    u_fit: ShaderFitOptions[fit],
    u_scale: scale,
    u_rotation: rotation,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies ColorPanelsUniforms;
}
