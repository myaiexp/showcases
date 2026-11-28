// God Rays presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  ShaderFitOptions,
  godRaysFragmentShader,
  type GodRaysParams,
  type GodRaysUniforms,
  type ShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';
import { noiseTexture } from '../../shared/noise.ts';

export { godRaysFragmentShader };
export const MIPMAPS: string[] | undefined = undefined;

// The presets of godRaysPresets, sizing included, as the docs ship them.
export const PRESETS: ShaderPreset<GodRaysParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: -0.55, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, colorBack: '#000000', colorBloom: '#0000ff',
      colors: ['#a600ff6e', '#6200fff0', '#ffffff', '#33fff5'], density: 0.3, spotty: 0.3, midIntensity: 0.4,
      midSize: 0.2, intensity: 0.8, bloom: 0.4, speed: 0.75, frame: 0,
    },
  },
  {
    name: 'Warp',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, colorBack: '#000000', colorBloom: '#222288', colors: ['#ff47d4', '#ff8c00', '#ffffff'],
      density: 0.45, spotty: 0.15, midIntensity: 0.4, midSize: 0.33, intensity: 0.79, bloom: 0.4, speed: 2, frame: 0,
    },
  },
  {
    name: 'Linear',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0.2, offsetY: -0.8, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, colorBack: '#000000', colorBloom: '#eeeeee', colors: ['#ffffff1f', '#ffffff3d', '#ffffff29'],
      density: 0.41, spotty: 0.25, midSize: 0.1, midIntensity: 0.75, intensity: 0.79, bloom: 1, speed: 0.5, frame: 0,
    },
  },
  {
    name: 'Ether',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: -0.6, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, colorBack: '#090f1d', colorBloom: '#ffffff', colors: ['#148effa6', '#c4dffebe', '#232a47'],
      density: 0.03, spotty: 0.77, midSize: 0.1, midIntensity: 0.6, intensity: 0.6, bloom: 0.6, speed: 1, frame: 0,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/god-rays-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colors', kind: 'colors', max: 5 },
  { key: 'colorBack', kind: 'colour' },
  { key: 'colorBloom', kind: 'colour' },
  { key: 'bloom', kind: 'range', min: 0, max: 1 },
  { key: 'intensity', kind: 'range', min: 0, max: 1 },
  { key: 'density', kind: 'range', min: 0, max: 1 },
  { key: 'spotty', kind: 'range', min: 0, max: 1 },
  { key: 'midSize', kind: 'range', min: 0, max: 1 },
  { key: 'midIntensity', kind: 'range', min: 0, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colorBloom, colors,
    density, spotty, midIntensity, midSize, intensity, bloom,
  } = p;
  return {
    u_colorBloom: getShaderColorFromString(colorBloom),
    u_colorBack: getShaderColorFromString(colorBack),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_density: density,
    u_spotty: spotty,
    u_midIntensity: midIntensity,
    u_midSize: midSize,
    u_intensity: intensity,
    u_bloom: bloom,
    u_noiseTexture: noiseTexture(),
    u_fit: ShaderFitOptions[fit],
    u_scale: scale,
    u_rotation: rotation,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies GodRaysUniforms;
}
