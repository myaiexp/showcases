// Metaballs presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  ShaderFitOptions,
  metaballsFragmentShader,
  type MetaballsParams,
  type MetaballsUniforms,
  type ShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';
import { noiseTexture } from '../../shared/noise.ts';

export { metaballsFragmentShader };
export const MIPMAPS: string[] | undefined = undefined;

// The presets of metaballsPresets, sizing included, as the docs ship them.
export const PRESETS: ShaderPreset<MetaballsParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#000000',
      colors: ['#6e33cc', '#ff5500', '#ffc105', '#ffc800', '#f585ff'], count: 10, size: 0.83,
    },
  },
  {
    name: 'Ink Drops',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 2, frame: 0, colorBack: '#ffffff00', colors: ['#000000'], count: 18, size: 0.1,
    },
  },
  {
    name: 'Solar',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colors: ['#ffc800', '#ff5500', '#ffc105'], colorBack: '#102f84', count: 7,
      size: 0.75,
    },
  },
  {
    name: 'Background',
    params: {
      fit: 'contain', scale: 4, rotation: 0, offsetX: -0.3, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0.5, frame: 0, colors: ['#ae00ff', '#00ff95', '#ffc105'], colorBack: '#2a273f',
      count: 13, size: 0.81,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/metaballs-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colors', kind: 'colors', max: 8 },
  { key: 'colorBack', kind: 'colour' },
  { key: 'count', kind: 'range', min: 1, max: 20 },
  { key: 'size', kind: 'range', min: 0, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colors, count,
    size,
  } = p;
  return {
    u_colorBack: getShaderColorFromString(colorBack),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_size: size,
    u_count: count,
    u_noiseTexture: noiseTexture(),
    u_fit: ShaderFitOptions[fit],
    u_rotation: rotation,
    u_scale: scale,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies MetaballsUniforms;
}
