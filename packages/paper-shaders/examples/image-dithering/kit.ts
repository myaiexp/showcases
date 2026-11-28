// ImageDithering presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  DitheringTypes,
  ShaderFitOptions,
  imageDitheringFragmentShader,
  type ImageDitheringParams,
  type ImageDitheringUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { imageDitheringFragmentShader };
export const MIPMAPS: string[] | undefined = undefined;

// The presets of imageDitheringPresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<ImageDitheringParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorFront: '#94ffaf', colorBack: '#000c38', colorHighlight: '#eaff94',
      type: '8x8', size: 2, colorSteps: 2, originalColors: false, inverted: false,
    },
  },
  {
    name: 'Noise',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorFront: '#a2997c', colorBack: '#000000', colorHighlight: '#ededed',
      type: 'random', size: 1, colorSteps: 1, originalColors: false, inverted: false,
    },
  },
  {
    name: 'Retro',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorFront: '#eeeeee', colorBack: '#5452ff', colorHighlight: '#eeeeee',
      type: '2x2', size: 3, colorSteps: 1, originalColors: true, inverted: false,
    },
  },
  {
    name: 'Natural',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorFront: '#ffffff', colorBack: '#000000', colorHighlight: '#ffffff',
      type: '8x8', size: 2, colorSteps: 5, originalColors: true, inverted: false,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/image-dithering-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colorBack', kind: 'colour' },
  { key: 'colorFront', kind: 'colour' },
  { key: 'colorHighlight', kind: 'colour' },
  { key: 'originalColors', kind: 'toggle' },
  { key: 'inverted', kind: 'toggle' },
  { key: 'type', kind: 'select', options: ['random', '2x2', '4x4', '8x8'] },
  { key: 'size', kind: 'range', min: 0.5, max: 20 },
  { key: 'colorSteps', kind: 'range', min: 1, max: 7, step: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorFront, colorBack,
    colorHighlight, type, size, colorSteps, originalColors, inverted,
  } = p;
  return {
    u_image: image,
    u_colorFront: getShaderColorFromString(colorFront),
    u_colorBack: getShaderColorFromString(colorBack),
    u_colorHighlight: getShaderColorFromString(colorHighlight),
    u_type: DitheringTypes[type],
    u_pxSize: size,
    u_colorSteps: colorSteps,
    u_originalColors: originalColors,
    u_inverted: inverted,
    u_fit: ShaderFitOptions[fit],
    u_rotation: rotation,
    u_scale: scale,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies ImageDitheringUniforms;
}
