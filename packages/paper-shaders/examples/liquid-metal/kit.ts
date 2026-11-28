// LiquidMetal presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  LiquidMetalShapes,
  ShaderFitOptions,
  liquidMetalFragmentShader,
  type LiquidMetalParams,
  type LiquidMetalUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { liquidMetalFragmentShader };
export const MIPMAPS: string[] | undefined = ['u_image'];

// The presets of liquidMetalPresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<LiquidMetalParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#AAAAAC', colorTint: '#ffffff', distortion: 0.07,
      repetition: 2, shiftRed: 0.3, shiftBlue: 0.3, contour: 0.4, softness: 0.1, angle: 70, shape: 'diamond',
    },
  },
  {
    name: 'Noir',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#000000', colorTint: '#606060', softness: 0.45,
      repetition: 1.5, shiftRed: 0, shiftBlue: 0, distortion: 0, contour: 0, angle: 90, shape: 'diamond',
    },
  },
  {
    name: 'Backdrop',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#AAAAAC', colorTint: '#ffffff', softness: 0.05,
      repetition: 1.5, shiftRed: 0.3, shiftBlue: 0.3, distortion: 0.1, contour: 0.4, shape: 'none', angle: 90,
    },
  },
  {
    name: 'Stripes',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#000000', colorTint: '#2c5d72', softness: 0.8, repetition: 6,
      shiftRed: 1, shiftBlue: -1, distortion: 0.4, contour: 0.4, shape: 'circle', angle: 0,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/liquid-metal-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colorBack', kind: 'colour' },
  { key: 'colorTint', kind: 'colour' },
  { key: 'shape', kind: 'select', options: ['none', 'circle', 'daisy', 'diamond', 'metaballs'] },
  { key: 'repetition', kind: 'range', min: 1, max: 10 },
  { key: 'softness', kind: 'range', min: 0, max: 1 },
  { key: 'shiftRed', kind: 'range', min: -1, max: 1 },
  { key: 'shiftBlue', kind: 'range', min: -1, max: 1 },
  { key: 'distortion', kind: 'range', min: 0, max: 1 },
  { key: 'contour', kind: 'range', min: 0, max: 1 },
  { key: 'angle', kind: 'range', min: 0, max: 360 },
  { key: 'speed', kind: 'range', min: -2, max: 4 },
  { key: 'scale', kind: 'range', min: 0.1, max: 4 },
  { key: 'rotation', kind: 'range', min: 0, max: 360 },
  { key: 'offsetX', kind: 'range', min: -1, max: 1 },
  { key: 'offsetY', kind: 'range', min: -1, max: 1 },
  { key: 'fit', kind: 'select', options: ['contain', 'cover'] },
  { key: 'originX', kind: 'range', min: 0, max: 1 },
  { key: 'originY', kind: 'range', min: 0, max: 1 },
];

export function uniformsOf(p: Params, image: HTMLImageElement, isImage = true) {
  const {
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colorTint,
    distortion, repetition, shiftRed, shiftBlue, contour, softness, angle, shape,
  } = p;
  return {
    u_colorBack: getShaderColorFromString(colorBack),
    u_colorTint: getShaderColorFromString(colorTint),
    u_image: image,
    u_contour: contour,
    u_distortion: distortion,
    u_softness: softness,
    u_repetition: repetition,
    u_shiftRed: shiftRed,
    u_shiftBlue: shiftBlue,
    u_angle: angle,
    u_isImage: isImage,
    u_shape: LiquidMetalShapes[shape],
    u_fit: ShaderFitOptions[fit],
    u_scale: scale,
    u_rotation: rotation,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies LiquidMetalUniforms;
}
