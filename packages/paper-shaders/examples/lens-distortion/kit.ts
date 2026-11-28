// LensDistortion presets, parameter table and prop-to-uniform mapping
import {
  ShaderFitOptions,
  lensDistortionFragmentShader,
  type LensDistortionParams,
  type LensDistortionUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { lensDistortionFragmentShader };
export const MIPMAPS: string[] | undefined = ['u_image'];

// The presets of lensDistortionPresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<LensDistortionParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, spread: 0.6, bias: 1, angle: 0, perspective: 0.1, count: 35, dispersion: 1,
      dispersionShift: 0, dispersionColor: 0.6, focusCenter: 0.8, focusEdges: 1, swirl: 0.35, noise: 0,
      noiseFrequency: 0.25, noiseOffset: 0, lensBulge: 0, lensCircle: 0, grainMixer: 0, grainOverlay: 0, imageX: 0,
      imageY: 0,
    },
  },
  {
    name: 'Fisheye',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, spread: 0.7, bias: 1, angle: 0, perspective: 0.75, count: 15,
      dispersion: 1, dispersionShift: 0, dispersionColor: 0.7, focusCenter: 0.9, focusEdges: 1, swirl: 1, noise: 0,
      noiseFrequency: 0.25, noiseOffset: 0, lensBulge: 0.95, lensCircle: 1, grainMixer: 0.5, grainOverlay: 0,
      imageX: 0, imageY: 0,
    },
  },
  {
    name: 'Duotone',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, spread: 0.1, bias: 0, angle: 0, perspective: 0, count: 2, dispersion: 1,
      dispersionShift: 0, dispersionColor: 0.1, focusCenter: 0, focusEdges: 0, swirl: 0, noise: 0,
      noiseFrequency: 0.25, noiseOffset: 0, lensBulge: 0, lensCircle: 0, grainMixer: 0.1, grainOverlay: 0.3,
      imageX: 0, imageY: 0,
    },
  },
  {
    name: 'Smoke',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, spread: 0.65, bias: -1, angle: 0, perspective: 0.4, count: 50,
      dispersion: 0, dispersionShift: 0, dispersionColor: 0.31, focusCenter: 0, focusEdges: 0.6, swirl: 0, noise: 1,
      noiseFrequency: 0.35, noiseOffset: 0.3, lensBulge: 0, lensCircle: 0, grainMixer: 0, grainOverlay: 0, imageX: 0,
      imageY: 0,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/lens-distortion-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'spread', kind: 'range', min: 0, max: 1 },
  { key: 'bias', kind: 'range', min: -1, max: 1 },
  { key: 'angle', kind: 'range', min: 0, max: 360 },
  { key: 'perspective', kind: 'range', min: 0, max: 1 },
  { key: 'count', kind: 'range', min: 2, max: 50, step: 1 },
  { key: 'dispersion', kind: 'range', min: 0, max: 1 },
  { key: 'dispersionShift', kind: 'range', min: -1, max: 1 },
  { key: 'dispersionColor', kind: 'range', min: 0, max: 1 },
  { key: 'focusCenter', kind: 'range', min: 0, max: 1 },
  { key: 'focusEdges', kind: 'range', min: 0, max: 1 },
  { key: 'swirl', kind: 'range', min: -1, max: 1 },
  { key: 'noise', kind: 'range', min: 0, max: 1 },
  { key: 'noiseFrequency', kind: 'range', min: 0, max: 1 },
  { key: 'noiseOffset', kind: 'range', min: 0, max: 1 },
  { key: 'lensBulge', kind: 'range', min: -1, max: 1 },
  { key: 'lensCircle', kind: 'range', min: 0, max: 1 },
  { key: 'grainMixer', kind: 'range', min: 0, max: 1 },
  { key: 'grainOverlay', kind: 'range', min: 0, max: 1 },
  { key: 'imageX', kind: 'range', min: -1, max: 1 },
  { key: 'imageY', kind: 'range', min: -1, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, spread, bias, angle,
    perspective, count, dispersion, dispersionShift, dispersionColor, focusCenter, focusEdges, swirl, noise,
    noiseFrequency, noiseOffset, lensBulge, lensCircle, grainMixer, grainOverlay, imageX, imageY,
  } = p;
  return {
    u_image: image,
    u_spread: spread,
    u_bias: bias,
    u_angle: angle,
    u_perspective: perspective,
    u_count: count,
    u_dispersion: dispersion,
    u_dispersionShift: dispersionShift,
    u_dispersionColor: dispersionColor,
    u_focusCenter: focusCenter,
    u_focusEdges: focusEdges,
    u_swirl: swirl,
    u_noise: noise,
    u_noiseFrequency: noiseFrequency,
    u_noiseOffset: noiseOffset,
    u_lensBulge: lensBulge,
    u_lensCircle: lensCircle,
    u_grainMixer: grainMixer,
    u_grainOverlay: grainOverlay,
    u_imageX: imageX,
    u_imageY: imageY,
    u_fit: ShaderFitOptions[fit],
    u_rotation: rotation,
    u_scale: scale,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies LensDistortionUniforms;
}
