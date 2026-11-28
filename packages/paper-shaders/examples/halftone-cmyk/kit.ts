// HalftoneCmyk presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  HalftoneCmykTypes,
  ShaderFitOptions,
  halftoneCmykFragmentShader,
  type HalftoneCmykParams,
  type HalftoneCmykUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';
import { noiseTexture } from '../../shared/noise.ts';

export { halftoneCmykFragmentShader };
export const MIPMAPS: string[] | undefined = undefined;

// The presets of halftoneCmykPresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<HalftoneCmykParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#fbfaf5', colorC: '#00b4ff', colorM: '#fc519f',
      colorY: '#ffd800', colorK: '#231f20', size: 0.2, contrast: 1, softness: 1, grainSize: 0.5, grainMixer: 0,
      grainOverlay: 0, gridNoise: 0.2, floodC: 0.15, floodM: 0, floodY: 0, floodK: 0, gainC: 0.3, gainM: 0,
      gainY: 0.2, gainK: 0, type: 'ink',
    },
  },
  {
    name: 'Drops',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#eeefd7', colorC: '#00b2ff', colorM: '#fc4f4f',
      colorY: '#ffd900', colorK: '#231f20', size: 0.88, contrast: 1.15, softness: 0, grainSize: 0.01,
      grainMixer: 0.05, grainOverlay: 0.25, gridNoise: 0.5, floodC: 0.15, floodM: 0, floodY: 0, floodK: 0, gainC: 1,
      gainM: 0.44, gainY: -1, gainK: 0, type: 'ink',
    },
  },
  {
    name: 'Newspaper',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#f2f1e8', colorC: '#7a7a75', colorM: '#7a7a75',
      colorY: '#7a7a75', colorK: '#231f20', size: 0.01, contrast: 2, softness: 0.2, grainSize: 0, grainMixer: 0,
      grainOverlay: 0.2, gridNoise: 0.6, floodC: 0, floodM: 0, floodY: 0, floodK: 0.1, gainC: -0.17, gainM: -0.45,
      gainY: -0.45, gainK: 0, type: 'dots',
    },
  },
  {
    name: 'Vintage',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#fffaf0', colorC: '#59afc5', colorM: '#d8697c',
      colorY: '#fad85c', colorK: '#2d2824', size: 0.2, contrast: 1.25, softness: 0.4, grainSize: 0.5,
      grainMixer: 0.15, grainOverlay: 0.1, gridNoise: 0.45, floodC: 0.15, floodM: 0, floodY: 0, floodK: 0,
      gainC: 0.3, gainM: 0, gainY: 0.2, gainK: 0, type: 'sharp',
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/halftone-cmyk-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colorBack', kind: 'colour' },
  { key: 'colorC', kind: 'colour' },
  { key: 'colorM', kind: 'colour' },
  { key: 'colorY', kind: 'colour' },
  { key: 'colorK', kind: 'colour' },
  { key: 'size', kind: 'range', min: 0, max: 1 },
  { key: 'gridNoise', kind: 'range', min: 0, max: 1 },
  { key: 'type', kind: 'select', options: ['dots', 'ink', 'sharp'] },
  { key: 'softness', kind: 'range', min: 0, max: 1 },
  { key: 'contrast', kind: 'range', min: 0, max: 2 },
  { key: 'floodC', kind: 'range', min: 0, max: 1 },
  { key: 'floodM', kind: 'range', min: 0, max: 1 },
  { key: 'floodY', kind: 'range', min: 0, max: 1 },
  { key: 'floodK', kind: 'range', min: 0, max: 1 },
  { key: 'gainC', kind: 'range', min: -1, max: 1 },
  { key: 'gainM', kind: 'range', min: -1, max: 1 },
  { key: 'gainY', kind: 'range', min: -1, max: 1 },
  { key: 'gainK', kind: 'range', min: -1, max: 1 },
  { key: 'grainSize', kind: 'range', min: 0, max: 1 },
  { key: 'grainMixer', kind: 'range', min: 0, max: 1 },
  { key: 'grainOverlay', kind: 'range', min: 0, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colorC, colorM,
    colorY, colorK, size, contrast, softness, grainSize, grainMixer, grainOverlay, gridNoise, floodC, floodM, floodY,
    floodK, gainC, gainM, gainY, gainK, type,
  } = p;
  return {
    u_image: image,
    u_noiseTexture: noiseTexture(),
    u_colorBack: getShaderColorFromString(colorBack),
    u_colorC: getShaderColorFromString(colorC),
    u_colorM: getShaderColorFromString(colorM),
    u_colorY: getShaderColorFromString(colorY),
    u_colorK: getShaderColorFromString(colorK),
    u_size: size,
    u_contrast: contrast,
    u_softness: softness,
    u_grainSize: grainSize,
    u_grainMixer: grainMixer,
    u_grainOverlay: grainOverlay,
    u_gridNoise: gridNoise,
    u_floodC: floodC,
    u_floodM: floodM,
    u_floodY: floodY,
    u_floodK: floodK,
    u_gainC: gainC,
    u_gainM: gainM,
    u_gainY: gainY,
    u_gainK: gainK,
    u_type: HalftoneCmykTypes[type],
    u_fit: ShaderFitOptions[fit],
    u_rotation: rotation,
    u_scale: scale,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies HalftoneCmykUniforms;
}
