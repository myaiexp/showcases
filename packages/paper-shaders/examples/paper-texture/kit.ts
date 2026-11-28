// PaperTexture presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  ShaderFitOptions,
  paperTextureFragmentShader,
  type PaperTextureParams,
  type PaperTextureUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';
import { noiseTexture } from '../../shared/noise.ts';

export { paperTextureFragmentShader };
export const MIPMAPS: string[] | undefined = ['u_image'];

// The presets of paperTexturePresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<PaperTextureParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 0.9, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#d3d2ab', colorPaper: '#ffffff', colorShadow: '#cccccc',
      blending: 1, distortion: 0.75, clip: false, angle: 300, seed: 4, roughness: 0.4, roughnessSize: 0.5,
      roughnessRows: 0, fiber: 0.4, fiberSize: 0.5, folds: 0.5, foldSizeX: 1, foldSizeY: 1, foldOffsetX: 0,
      foldOffsetY: 0, wrinkles: 1, wrinkleSize: 0.65, crumples: 0, crumpleCount: 6, drops: 0.4,
    },
  },
  {
    name: 'Spread',
    params: {
      fit: 'contain', scale: 0.9, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#ffffff00', colorPaper: '#ffffffb5', colorShadow: '#b3b3b3',
      blending: 1, distortion: -0.3, clip: true, angle: 236, seed: 613, roughness: 0.15, roughnessSize: 0.25,
      roughnessRows: 0, fiber: 0.5, fiberSize: 0.5, folds: 1, foldSizeX: 0.4, foldSizeY: 0.89, foldOffsetX: 0,
      foldOffsetY: 0, wrinkles: 0, wrinkleSize: 0.65, crumples: 0, crumpleCount: 9, drops: 0,
    },
  },
  {
    name: 'Creased',
    params: {
      fit: 'contain', scale: 0.9, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#d3d2ab', colorPaper: '#ffffff', colorShadow: '#b3b3b3',
      blending: 1, distortion: -0.5, clip: false, angle: 60, seed: 49, roughness: 0.4, roughnessSize: 0.25,
      roughnessRows: 0, fiber: 0.4, fiberSize: 0.5, folds: 0, foldSizeX: 0.6, foldSizeY: 0.89, foldOffsetX: 0.59,
      foldOffsetY: 1, wrinkles: 0, wrinkleSize: 0.65, crumples: 1, crumpleCount: 4, drops: 0,
    },
  },
  {
    name: 'Flat',
    params: {
      fit: 'contain', scale: 0.9, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#d4cdab', colorPaper: '#ffffffa8', colorShadow: '#b3b3b3',
      blending: 1, distortion: 0, clip: false, angle: 0, seed: 455, roughness: 1, roughnessSize: 0.5,
      roughnessRows: 0.6, fiber: 0.7, fiberSize: 1, folds: 0, foldSizeX: 0, foldSizeY: 0.44, foldOffsetX: 0,
      foldOffsetY: 0, wrinkles: 0, wrinkleSize: 0, crumples: 0, crumpleCount: 6, drops: 0.2,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/paper-texture-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colorBack', kind: 'colour' },
  { key: 'colorPaper', kind: 'colour' },
  { key: 'colorShadow', kind: 'colour' },
  { key: 'blending', kind: 'range', min: 0, max: 1 },
  { key: 'distortion', kind: 'range', min: -1, max: 1 },
  { key: 'clip', kind: 'toggle' },
  { key: 'angle', kind: 'range', min: 0, max: 360 },
  { key: 'seed', kind: 'range', min: 0, max: 1000 },
  { key: 'roughness', kind: 'range', min: 0, max: 1 },
  { key: 'roughnessSize', kind: 'range', min: 0, max: 1 },
  { key: 'roughnessRows', kind: 'range', min: 0, max: 1 },
  { key: 'fiber', kind: 'range', min: 0, max: 1 },
  { key: 'fiberSize', kind: 'range', min: 0, max: 1 },
  { key: 'folds', kind: 'range', min: 0, max: 1 },
  { key: 'foldSizeX', kind: 'range', min: 0, max: 1 },
  { key: 'foldSizeY', kind: 'range', min: 0, max: 1 },
  { key: 'foldOffsetX', kind: 'range', min: 0, max: 1 },
  { key: 'foldOffsetY', kind: 'range', min: 0, max: 1 },
  { key: 'wrinkles', kind: 'range', min: 0, max: 1 },
  { key: 'wrinkleSize', kind: 'range', min: 0, max: 1 },
  { key: 'crumples', kind: 'range', min: 0, max: 1 },
  { key: 'crumpleCount', kind: 'range', min: 2, max: 15, step: 1 },
  { key: 'drops', kind: 'range', min: 0, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colorPaper,
    colorShadow, blending, distortion, clip, angle, seed, roughness, roughnessSize, roughnessRows, fiber, fiberSize,
    folds, foldSizeX, foldSizeY, foldOffsetX, foldOffsetY, wrinkles, wrinkleSize, crumples, crumpleCount, drops,
  } = p;
  return {
    u_image: image,
    u_isImage: isImage,
    u_colorBack: getShaderColorFromString(colorBack),
    u_colorPaper: getShaderColorFromString(colorPaper),
    u_colorShadow: getShaderColorFromString(colorShadow),
    u_blending: blending,
    u_distortion: distortion,
    u_clip: clip,
    u_angle: angle,
    u_seed: seed,
    u_roughness: roughness,
    u_roughnessSize: roughnessSize,
    u_roughnessRows: roughnessRows,
    u_fiber: fiber,
    u_fiberSize: fiberSize,
    u_folds: folds,
    u_foldSizeX: foldSizeX,
    u_foldSizeY: foldSizeY,
    u_foldOffsetX: foldOffsetX,
    u_foldOffsetY: foldOffsetY,
    u_wrinkles: wrinkles,
    u_wrinkleSize: wrinkleSize,
    u_crumples: crumples,
    u_crumpleCount: crumpleCount,
    u_drops: drops,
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
  } satisfies PaperTextureUniforms;
}
