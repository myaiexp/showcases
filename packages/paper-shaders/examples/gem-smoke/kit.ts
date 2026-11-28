// GemSmoke presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  GemSmokeShapes,
  ShaderFitOptions,
  gemSmokeFragmentShader,
  type GemSmokeParams,
  type GemSmokeUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { gemSmokeFragmentShader };
export const MIPMAPS: string[] | undefined = ['u_image'];

// The presets of gemSmokePresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<GemSmokeParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#f0efea', colorInner: '#fafaf5',
      colors: ['#333333', '#e7e6df'], outerGlow: 0.55, innerGlow: 1, innerDistortion: 0.8, outerDistortion: 0.6,
      offset: 0, angle: 0, size: 0.8, shape: 'diamond',
    },
  },
  {
    name: 'Fire',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#000000', colorInner: '#000000',
      colors: ['#fe5b16', '#f7ff61', '#ffffff'], outerGlow: 1, innerGlow: 0.65, innerDistortion: 0.6,
      outerDistortion: 0.8, offset: 0, angle: 0, size: 0.8, shape: 'diamond',
    },
  },
  {
    name: 'Fluorescent',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#000000', colorInner: '#000000',
      colors: ['#2fb64c', '#cdff61', '#ffffff'], outerGlow: 0, innerGlow: 1, innerDistortion: 1,
      outerDistortion: 0.8, offset: 0, angle: 0, size: 0.8, shape: 'diamond',
    },
  },
  {
    name: 'Infrared',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0.5, frame: 0, colorBack: '#cd28dc', colorInner: '#00000000',
      colors: ['#ff9900', '#fff67a', '#dcff52', '#00ffbb', '#0077ff'], outerGlow: 1, innerGlow: 1,
      innerDistortion: 1, outerDistortion: 1, offset: 0.2, angle: 0, size: 1, shape: 'diamond',
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/gem-smoke-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'shape', kind: 'select', options: ['none', 'circle', 'daisy', 'diamond', 'metaballs'] },
  { key: 'colors', kind: 'colors', max: 6 },
  { key: 'colorBack', kind: 'colour' },
  { key: 'innerDistortion', kind: 'range', min: 0, max: 1 },
  { key: 'outerDistortion', kind: 'range', min: 0, max: 1 },
  { key: 'outerGlow', kind: 'range', min: 0, max: 1 },
  { key: 'innerGlow', kind: 'range', min: 0, max: 1 },
  { key: 'colorInner', kind: 'colour' },
  { key: 'offset', kind: 'range', min: -1, max: 1 },
  { key: 'angle', kind: 'range', min: 0, max: 360 },
  { key: 'size', kind: 'range', min: 0, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colorInner, colors,
    outerGlow, innerGlow, innerDistortion, outerDistortion, offset, angle, size, shape,
  } = p;
  return {
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_colorBack: getShaderColorFromString(colorBack),
    u_image: image,
    u_innerDistortion: innerDistortion,
    u_outerDistortion: outerDistortion,
    u_outerGlow: outerGlow,
    u_innerGlow: innerGlow,
    u_colorInner: getShaderColorFromString(colorInner),
    u_offset: offset,
    u_angle: angle,
    u_size: size,
    u_isImage: isImage,
    u_shape: GemSmokeShapes[shape],
    u_fit: ShaderFitOptions[fit],
    u_scale: scale,
    u_rotation: rotation,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies GemSmokeUniforms;
}
