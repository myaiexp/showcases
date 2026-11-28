// HalftoneDots presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  HalftoneDotsGrids,
  HalftoneDotsTypes,
  ShaderFitOptions,
  halftoneDotsFragmentShader,
  type HalftoneDotsParams,
  type HalftoneDotsUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { halftoneDotsFragmentShader };
export const MIPMAPS: string[] | undefined = undefined;

// The presets of halftoneDotsPresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<HalftoneDotsParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#f2f1e8', colorFront: '#2b2b2b', size: 0.5, radius: 1.25,
      contrast: 0.4, originalColors: false, inverted: false, grainMixer: 0.2, grainOverlay: 0.2, grainSize: 0.5,
      grid: 'hex', type: 'gooey',
    },
  },
  {
    name: 'LED screen',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#000000', colorFront: '#29ff7b', size: 0.5, radius: 1.5,
      contrast: 0.3, originalColors: false, inverted: false, grainMixer: 0, grainOverlay: 0, grainSize: 0.5,
      grid: 'square', type: 'soft',
    },
  },
  {
    name: 'Mosaic',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#000000', colorFront: '#b2aeae', size: 0.6, radius: 2,
      contrast: 0.01, originalColors: true, inverted: false, grainMixer: 0, grainOverlay: 0, grainSize: 0.5,
      grid: 'hex', type: 'classic',
    },
  },
  {
    name: 'Round and square',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#141414', colorFront: '#ff8000', size: 0.8, radius: 1,
      contrast: 1, originalColors: false, inverted: true, grainMixer: 0.05, grainOverlay: 0.3, grainSize: 0.5,
      grid: 'square', type: 'holes',
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/halftone-dots-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colorBack', kind: 'colour' },
  { key: 'colorFront', kind: 'colour' },
  { key: 'originalColors', kind: 'toggle' },
  { key: 'type', kind: 'select', options: ['classic', 'gooey', 'holes', 'soft'] },
  { key: 'inverted', kind: 'toggle' },
  { key: 'grid', kind: 'select', options: ['square', 'hex'] },
  { key: 'size', kind: 'range', min: 0, max: 1 },
  { key: 'radius', kind: 'range', min: 0, max: 2 },
  { key: 'contrast', kind: 'range', min: 0, max: 1 },
  { key: 'grainMixer', kind: 'range', min: 0, max: 1 },
  { key: 'grainOverlay', kind: 'range', min: 0, max: 1 },
  { key: 'grainSize', kind: 'range', min: 0, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colorFront, size,
    radius, contrast, originalColors, inverted, grainMixer, grainOverlay, grainSize, grid, type,
  } = p;
  return {
    u_image: image,
    u_colorFront: getShaderColorFromString(colorFront),
    u_colorBack: getShaderColorFromString(colorBack),
    u_size: size,
    u_radius: radius,
    u_contrast: contrast,
    u_originalColors: originalColors,
    u_inverted: inverted,
    u_grainMixer: grainMixer,
    u_grainOverlay: grainOverlay,
    u_grainSize: grainSize,
    u_grid: HalftoneDotsGrids[grid],
    u_type: HalftoneDotsTypes[type],
    u_fit: ShaderFitOptions[fit],
    u_rotation: rotation,
    u_scale: scale,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies HalftoneDotsUniforms;
}
