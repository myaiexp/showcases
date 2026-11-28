// Water presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  ShaderFitOptions,
  waterFragmentShader,
  type WaterParams,
  type WaterUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { waterFragmentShader };
export const MIPMAPS: string[] | undefined = ['u_image'];

// The presets of waterPresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<WaterParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'contain', scale: 0.8, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#909090', colorHighlight: '#ffffff', highlights: 0.07,
      layering: 0.5, edges: 0.8, waves: 0.3, caustic: 0.1, size: 1,
    },
  },
  {
    name: 'Slow-mo',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0.1, frame: 0, colorBack: '#909090', colorHighlight: '#ffffff', highlights: 0.4,
      layering: 0, edges: 0, waves: 0, caustic: 0.2, size: 0.7,
    },
  },
  {
    name: 'Abstract',
    params: {
      fit: 'cover', scale: 3, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 1, frame: 0, colorBack: '#909090', colorHighlight: '#ffffff', highlights: 0,
      layering: 0, edges: 1, waves: 1, caustic: 0.4, size: 0.15,
    },
  },
  {
    name: 'Streaming',
    params: {
      fit: 'contain', scale: 0.4, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 2, frame: 0, colorBack: '#909090', colorHighlight: '#ffffff', highlights: 0,
      layering: 0, edges: 0, waves: 0.5, caustic: 0, size: 0.5,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/water-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colorBack', kind: 'colour' },
  { key: 'colorHighlight', kind: 'colour' },
  { key: 'highlights', kind: 'range', min: 0, max: 1 },
  { key: 'layering', kind: 'range', min: 0, max: 1 },
  { key: 'edges', kind: 'range', min: 0, max: 1 },
  { key: 'waves', kind: 'range', min: 0, max: 1 },
  { key: 'caustic', kind: 'range', min: 0, max: 1 },
  { key: 'size', kind: 'range', min: 0.01, max: 7 },
  { key: 'speed', kind: 'range', min: -2, max: 4 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colorHighlight,
    highlights, layering, edges, waves, caustic, size,
  } = p;
  return {
    u_image: image,
    u_colorBack: getShaderColorFromString(colorBack),
    u_colorHighlight: getShaderColorFromString(colorHighlight),
    u_highlights: highlights,
    u_layering: layering,
    u_waves: waves,
    u_edges: edges,
    u_caustic: caustic,
    u_size: size,
    u_fit: ShaderFitOptions[fit],
    u_rotation: rotation,
    u_scale: scale,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies WaterUniforms;
}
