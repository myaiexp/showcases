// FlutedGlass presets, parameter table and prop-to-uniform mapping
import {
  getShaderColorFromString,
  GlassDistortionShapes,
  GlassGridShapes,
  ShaderFitOptions,
  flutedGlassFragmentShader,
  type FlutedGlassParams,
  type FlutedGlassUniforms,
  type ImageShaderPreset,
} from '@paper-design/shaders';
import type { Spec } from '../../shared/specs.ts';

export { flutedGlassFragmentShader };
export const MIPMAPS: string[] | undefined = ['u_image'];

// The presets of flutedGlassPresets, sizing included, as the docs ship them.
export const PRESETS: ImageShaderPreset<FlutedGlassParams>[] = [
  {
    name: 'Default',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#00000000', colorShadow: '#000000', colorHighlight: '#ffffff',
      shadows: 0.25, size: 0.5, angle: 0, distortionShape: 'prism', highlights: 0.1, shape: 'lines', distortion: 0.5,
      shift: 0, blur: 0, edges: 0.25, stretch: 0, margin: 0, marginLeft: 0, marginRight: 0, marginTop: 0,
      marginBottom: 0, grainMixer: 0, grainOverlay: 0,
    },
  },
  {
    name: 'Abstract',
    params: {
      fit: 'cover', scale: 4, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#00000000', colorShadow: '#000000', colorHighlight: '#ffffff',
      shadows: 0, size: 0.7, angle: 30, distortionShape: 'flat', highlights: 0, shape: 'linesIrregular',
      distortion: 1, shift: 0, blur: 1, edges: 0.5, stretch: 1, margin: 0, marginLeft: 0, marginRight: 0,
      marginTop: 0, marginBottom: 0, grainMixer: 0.1, grainOverlay: 0.1,
    },
  },
  {
    name: 'Waves',
    params: {
      fit: 'cover', scale: 1.2, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#00000000', colorShadow: '#000000', colorHighlight: '#ffffff',
      shadows: 0, size: 0.9, angle: 0, distortionShape: 'contour', highlights: 0, shape: 'wave', distortion: 0.5,
      shift: 0, blur: 0.1, edges: 0.5, stretch: 1, margin: 0, marginLeft: 0, marginRight: 0, marginTop: 0,
      marginBottom: 0, grainMixer: 0, grainOverlay: 0.05,
    },
  },
  {
    name: 'Folds',
    params: {
      fit: 'cover', scale: 1, rotation: 0, offsetX: 0, offsetY: 0, originX: 0.5, originY: 0.5, worldWidth: 0,
      worldHeight: 0, speed: 0, frame: 0, colorBack: '#00000000', colorShadow: '#000000', colorHighlight: '#ffffff',
      shadows: 0.4, size: 0.4, angle: 0, distortionShape: 'cascade', highlights: 0, shape: 'lines', distortion: 0.75,
      shift: 0, blur: 0.25, edges: 0.5, stretch: 0, margin: 0.1, marginLeft: 0.1, marginRight: 0.1, marginTop: 0.1,
      marginBottom: 0.1, grainMixer: 0, grainOverlay: 0,
    },
  },
];
export type Params = (typeof PRESETS)[number]['params'];

// Every documented parameter (shader-defs/fluted-glass-def.ts) with its range.
export const SPECS: Spec[] = [
  { key: 'colorBack', kind: 'colour' },
  { key: 'colorShadow', kind: 'colour' },
  { key: 'colorHighlight', kind: 'colour' },
  { key: 'shadows', kind: 'range', min: 0, max: 1 },
  { key: 'highlights', kind: 'range', min: 0, max: 1 },
  { key: 'size', kind: 'range', min: 0, max: 1, step: 0.001 },
  { key: 'shape', kind: 'select', options: ['pattern', 'wave', 'lines', 'linesIrregular', 'zigzag'] },
  { key: 'angle', kind: 'range', min: 0, max: 180 },
  { key: 'distortionShape', kind: 'select', options: ['prism', 'lens', 'contour', 'cascade', 'flat'] },
  { key: 'distortion', kind: 'range', min: 0, max: 1 },
  { key: 'shift', kind: 'range', min: -1, max: 1 },
  { key: 'stretch', kind: 'range', min: 0, max: 1 },
  { key: 'blur', kind: 'range', min: 0, max: 1 },
  { key: 'edges', kind: 'range', min: 0, max: 1 },
  { key: 'marginLeft', kind: 'range', min: 0, max: 1 },
  { key: 'marginRight', kind: 'range', min: 0, max: 1 },
  { key: 'marginTop', kind: 'range', min: 0, max: 1 },
  { key: 'grainMixer', kind: 'range', min: 0, max: 1 },
  { key: 'grainOverlay', kind: 'range', min: 0, max: 1 },
  { key: 'marginBottom', kind: 'range', min: 0, max: 1 },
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
    fit, scale, rotation, offsetX, offsetY, originX, originY, worldWidth, worldHeight, colorBack, colorShadow,
    colorHighlight, shadows, size, angle, distortionShape, highlights, shape, distortion, shift, blur, edges,
    stretch, marginLeft, marginRight, marginTop, marginBottom, grainMixer, grainOverlay,
  } = p;
  return {
    u_image: image,
    u_colorBack: getShaderColorFromString(colorBack),
    u_colorShadow: getShaderColorFromString(colorShadow),
    u_colorHighlight: getShaderColorFromString(colorHighlight),
    u_shadows: shadows,
    u_size: size,
    u_angle: angle,
    u_distortion: distortion,
    u_shift: shift,
    u_blur: blur,
    u_edges: edges,
    u_stretch: stretch,
    u_distortionShape: GlassDistortionShapes[distortionShape],
    u_highlights: highlights,
    u_shape: GlassGridShapes[shape],
    u_marginLeft: marginLeft,
    u_marginRight: marginRight,
    u_marginTop: marginTop,
    u_marginBottom: marginBottom,
    u_grainMixer: grainMixer,
    u_grainOverlay: grainOverlay,
    u_fit: ShaderFitOptions[fit],
    u_scale: scale,
    u_rotation: rotation,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  } satisfies FlutedGlassUniforms;
}
