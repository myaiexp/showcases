// Static Radial Gradient: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  staticRadialGradientFragmentShader,
  staticRadialGradientMeta,
  type StaticRadialGradientUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { colour, colourList, heading, presets, slider } from '../../shared/panel.ts';

// The presets the React package ships (staticRadialGradientPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    sizing: objectSizing({ scale: 1 }),
    colorBack: '#000000',
    colors: ['#00bbff', '#00ffe1', '#ffffff'],
    radius: 0.8,
    focalDistance: 0.99,
    focalAngle: 0,
    falloff: 0.24,
    mixing: 0.5,
    distortion: 0,
    distortionShift: 0,
    distortionFreq: 12,
    grainMixer: 0,
    grainOverlay: 0,
  },
  {
    name: 'Lo-Fi',
    sizing: objectSizing(),
    colorBack: '#2e1f27',
    colors: ['#d72638', '#3f88c5', '#f49d37'],
    radius: 1,
    focalDistance: 0,
    focalAngle: 0,
    falloff: 0.9,
    mixing: 0.7,
    distortion: 0,
    distortionShift: 0,
    distortionFreq: 12,
    grainMixer: 1,
    grainOverlay: 0.5,
  },
  {
    name: 'Cross Section',
    sizing: objectSizing({ scale: 1 }),
    colorBack: '#3d348b',
    colors: ['#7678ed', '#f7b801', '#f18701', '#37a066'],
    radius: 1,
    focalDistance: 0,
    focalAngle: 0,
    falloff: 0,
    mixing: 0,
    distortion: 1,
    distortionShift: 0,
    distortionFreq: 12,
    grainMixer: 0,
    grainOverlay: 0,
  },
  {
    name: 'Radial',
    sizing: objectSizing({ scale: 1 }),
    colorBack: '#264653',
    colors: ['#9c2b2b', '#f4a261', '#ffffff'],
    radius: 1,
    focalDistance: 0,
    focalAngle: 0,
    falloff: 0,
    mixing: 1,
    distortion: 0,
    distortionShift: 0,
    distortionFreq: 12,
    grainMixer: 0,
    grainOverlay: 0,
  },
];

interface Look {
  sizing: ShaderSizingUniforms;
  colors: string[];
  colorBack: string;
  radius: number;
  focalDistance: number;
  focalAngle: number;
  falloff: number;
  mixing: number;
  distortion: number;
  distortionShift: number;
  distortionFreq: number;
  grainMixer: number;
  grainOverlay: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_radius: p.radius,
    u_focalDistance: p.focalDistance,
    u_focalAngle: p.focalAngle,
    u_falloff: p.falloff,
    u_mixing: p.mixing,
    u_distortion: p.distortion,
    u_distortionShift: p.distortionShift,
    u_distortionFreq: p.distortionFreq,
    u_grainMixer: p.grainMixer,
    u_grainOverlay: p.grainOverlay,
    ...p.sizing,
  }) satisfies StaticRadialGradientUniforms;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      staticRadialGradientFragmentShader,
      uniformsOf(first),
      undefined,
      0,
      0,
      stage.minPixelRatio,
      stage.maxPixelCount,
    ),
  );

  // Every control edits one field of `look` and pushes the whole uniform set again.
  const edit =
    <K extends keyof Look>(key: K) =>
    (value: Look[K]): void => {
      look[key] = value;
      shader.setUniforms(uniformsOf(look));
    };

  heading(stage.panel, 'Presets');
  const show = presets(stage.panel, PRESETS, (p) => {
    Object.assign(look, p);
    shader.setUniforms(uniformsOf(p));
    rows.colors.set(p.colors);
    rows.colorBack.set(p.colorBack);
    rows.radius.set(p.radius);
    rows.focalDistance.set(p.focalDistance);
    rows.focalAngle.set(p.focalAngle);
    rows.falloff.set(p.falloff);
    rows.mixing.set(p.mixing);
    rows.distortion.set(p.distortion);
    rows.distortionShift.set(p.distortionShift);
    rows.distortionFreq.set(p.distortionFreq);
    rows.grainMixer.set(p.grainMixer);
    rows.grainOverlay.set(p.grainOverlay);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colors: colourList(stage.panel, 'colors', first.colors, { max: staticRadialGradientMeta.maxColorCount }, edit('colors')),
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    radius: slider(stage.panel, 'radius', { min: 0, max: 3, value: first.radius }, edit('radius')),
    focalDistance: slider(stage.panel, 'focalDistance', { min: 0, max: 3, value: first.focalDistance }, edit('focalDistance')),
    focalAngle: slider(stage.panel, 'focalAngle', { min: 0, max: 360, step: 1, value: first.focalAngle }, edit('focalAngle')),
    falloff: slider(stage.panel, 'falloff', { min: -1, max: 1, value: first.falloff }, edit('falloff')),
    mixing: slider(stage.panel, 'mixing', { min: 0, max: 1, value: first.mixing }, edit('mixing')),
    distortion: slider(stage.panel, 'distortion', { min: 0, max: 1, value: first.distortion }, edit('distortion')),
    distortionShift: slider(stage.panel, 'distortionShift', { min: -1, max: 1, value: first.distortionShift }, edit('distortionShift')),
    distortionFreq: slider(stage.panel, 'distortionFreq', { min: 0, max: 20, step: 1, value: first.distortionFreq }, edit('distortionFreq')),
    grainMixer: slider(stage.panel, 'grainMixer', { min: 0, max: 1, value: first.grainMixer }, edit('grainMixer')),
    grainOverlay: slider(stage.panel, 'grainOverlay', { min: 0, max: 1, value: first.grainOverlay }, edit('grainOverlay')),
    scale: slider(stage.panel, 'scale', { min: 0.01, max: 6, value: first.sizing.u_scale }, (v) => {
      look.sizing = { ...look.sizing, u_scale: v };
      shader.setUniforms({ u_scale: v });
    }),
    rotation: slider(stage.panel, 'rotation', { min: 0, max: 360, step: 1, value: first.sizing.u_rotation }, (v) => {
      look.sizing = { ...look.sizing, u_rotation: v };
      shader.setUniforms({ u_rotation: v });
    }),
  };

  // A card has no buttons: it steps through the presets on its own, and turns the still picture so it never looks frozen.
  if (stage.preview) {
    let i = 0;
    stage.every(3500, () => show((i = (i + 1) % PRESETS.length)));
    stage.loop((t) => shader.setUniforms({ u_rotation: look.sizing.u_rotation + t * 12 }));
  }
  return () => stage.dispose();
};

export default mount;
