// SmokeRing presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  ShaderFitOptions,
  smokeRingFragmentShader,
  type SmokeRingParams,
  type SmokeRingUniforms,
  type ShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';
import { noiseTexture } from '../../shared/noise.ts';

export { smokeRingFragmentShader };
export const MIPMAPS: string[] | undefined = undefined;

// The presets of smokeRingPresets, sizing included, as the docs ship them.
export const PRESETS: ShaderPreset<SmokeRingParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 0.8, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0.5, frame: 0, colorBack: '#000000', colors: ['#ffffff'], noiseScale: 3,
      noiseIterations: 8, radius: 0.25, thickness: 0.65, innerShape: 0.7,
    },
  },
  {
    name: 'Line',
    params: {
      fit: 'contain', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, frame: 0, colorBack: '#000000', colors: ['#4540a4', '#1fe8ff'], noiseScale: 1.1,
      noiseIterations: 2, radius: 0.38, thickness: 0.01, innerShape: 0.88, speed: 4,
    },
  },
  {
    name: 'Solar',
    params: {
      fit: 'contain', scale: 2, rotation: 0, offsetX: 0, offsetY: 1, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#000000',
      colors: ['#ffffff', '#ffca0a', '#fc6203', '#fc620366'], noiseScale: 2, noiseIterations: 3, radius: 0.4,
      thickness: 0.8, innerShape: 4,
    },
  },
  {
    name: 'Cloud',
    params: {
      fit: 'contain', scale: 2.5, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, frame: 0, colorBack: '#81ADEC', colors: ['#ffffff'], noiseScale: 3, noiseIterations: 10,
      radius: 0.5, thickness: 0.65, innerShape: 0.85, speed: 0.5,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/smoke-ring-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colors', kind: 'colors', max: 10 },
  { key: 'colorBack', kind: 'colour' },
  { key: 'thickness', kind: 'range', min: 0.01, max: 1 },
  { key: 'radius', kind: 'range', min: 0, max: 1 },
  { key: 'innerShape', kind: 'range', min: 0, max: 4 },
  { key: 'noiseIterations', kind: 'range', min: 1, max: 8, step: 1 },
  { key: 'noiseScale', kind: 'range', min: 0.01, max: 5 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colors, noiseScale,
    noiseIterations, radius, thickness, innerShape,
  } = p;
  return {
    u_colorBack: getShaderColorFromString(colorBack),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_noiseScale: noiseScale,
    u_thickness: thickness,
    u_radius: radius,
    u_innerShape: innerShape,
    u_noiseIterations: noiseIterations,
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
  } satisfies SmokeRingUniforms;
}
