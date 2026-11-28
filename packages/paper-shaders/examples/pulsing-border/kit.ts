// PulsingBorder presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  PulsingBorderAspectRatios,
  ShaderFitOptions,
  pulsingBorderFragmentShader,
  type PulsingBorderParams,
  type PulsingBorderUniforms,
  type ShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';
import { noiseTexture } from '../../shared/noise.ts';

export { pulsingBorderFragmentShader };
export const MIPMAPS: string[] | undefined = undefined;

// The presets of pulsingBorderPresets, sizing included, as the docs ship them.
export const PRESETS: ShaderPreset<PulsingBorderParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#000000', colors: ['#0dc1fd', '#d915ef', '#ff3f2ecc'],
      roundness: 0.25, thickness: 0.1, margin: 0, marginLeft: 0, marginRight: 0, marginTop: 0, marginBottom: 0,
      aspectRatio: 'auto', softness: 0.75, intensity: 0.2, bloom: 0.25, spots: 4, spotSize: 0.5, pulse: 0.25,
      smoke: 0.3, smokeSize: 0.6,
    },
  },
  {
    name: 'Circle',
    params: {
      fit: 'contain', scale: 0.6, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, aspectRatio: 'square', speed: 1, frame: 0, colorBack: '#000000',
      colors: ['#0dc1fd', '#d915ef', '#ff3f2ecc'], roundness: 1, margin: 0, marginLeft: 0, marginRight: 0,
      marginTop: 0, marginBottom: 0, thickness: 0, softness: 0.75, intensity: 0.2, bloom: 0.45, spots: 3,
      spotSize: 0.4, pulse: 0.5, smoke: 1, smokeSize: 0,
    },
  },
  {
    name: 'Northern lights',
    params: {
      fit: 'contain', scale: 1.1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0.18, frame: 0, colors: ['#4c4794', '#774a7d', '#12694a', '#0aff78', '#4733cc'],
      colorBack: '#0c182c', roundness: 0, thickness: 1, softness: 1, margin: 0, marginLeft: 0, marginRight: 0,
      marginTop: 0, marginBottom: 0, aspectRatio: 'auto', intensity: 0.1, bloom: 0.2, spots: 4, spotSize: 0.25,
      pulse: 0, smoke: 0.32, smokeSize: 0.5,
    },
  },
  {
    name: 'Solid line',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colors: ['#81ADEC'], colorBack: '#00000000', roundness: 0, thickness: 0.05,
      margin: 0, marginLeft: 0, marginRight: 0, marginTop: 0, marginBottom: 0, aspectRatio: 'auto', softness: 0,
      intensity: 0, bloom: 0.15, spots: 4, spotSize: 1, pulse: 0, smoke: 0, smokeSize: 0,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/pulsing-border-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colors', kind: 'colors', max: 5 },
  { key: 'colorBack', kind: 'colour' },
  { key: 'roundness', kind: 'range', min: 0, max: 1 },
  { key: 'thickness', kind: 'range', min: 0, max: 1 },
  { key: 'softness', kind: 'range', min: 0, max: 1 },
  { key: 'aspectRatio', kind: 'select', options: ['auto', 'square'] },
  { key: 'intensity', kind: 'range', min: 0, max: 1 },
  { key: 'bloom', kind: 'range', min: 0, max: 1 },
  { key: 'spots', kind: 'range', min: 1, max: 4, step: 1 },
  { key: 'spotSize', kind: 'range', min: 0, max: 1 },
  { key: 'pulse', kind: 'range', min: 0, max: 1 },
  { key: 'smoke', kind: 'range', min: 0, max: 1 },
  { key: 'smokeSize', kind: 'range', min: 0, max: 1 },
  { key: 'marginLeft', kind: 'range', min: 0, max: 1 },
  { key: 'marginRight', kind: 'range', min: 0, max: 1 },
  { key: 'marginTop', kind: 'range', min: 0, max: 1 },
  { key: 'marginBottom', kind: 'range', min: 0, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colors, roundness,
    thickness, marginLeft, marginRight, marginTop, marginBottom, aspectRatio, softness, intensity, bloom, spots,
    spotSize, pulse, smoke, smokeSize,
  } = p;
  return {
    u_colorBack: getShaderColorFromString(colorBack),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_roundness: roundness,
    u_thickness: thickness,
    u_marginLeft: marginLeft,
    u_marginRight: marginRight,
    u_marginTop: marginTop,
    u_marginBottom: marginBottom,
    u_aspectRatio: PulsingBorderAspectRatios[aspectRatio],
    u_softness: softness,
    u_intensity: intensity,
    u_bloom: bloom,
    u_spots: spots,
    u_spotSize: spotSize,
    u_pulse: pulse,
    u_smoke: smoke,
    u_smokeSize: smokeSize,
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
  } satisfies PulsingBorderUniforms;
}
