// Static Mesh Gradient: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  staticMeshGradientFragmentShader,
  staticMeshGradientMeta,
  type StaticMeshGradientUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { colourList, heading, presets, slider } from '../../shared/panel.ts';

// The presets the React package ships (staticMeshGradientPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    sizing: objectSizing({ rotation: 270 }),
    colors: ['#ffad0a', '#6200ff', '#e2a3ff', '#ff99fd'],
    positions: 2,
    waveX: 1,
    waveXShift: 0.6,
    waveY: 1,
    waveYShift: 0.21,
    mixing: 0.93,
    grainMixer: 0,
    grainOverlay: 0,
  },
  {
    name: '1960s',
    sizing: objectSizing(),
    colors: ['#000000', '#082400', '#b1aa91', '#8e8c15'],
    positions: 42,
    waveX: 0.45,
    waveXShift: 0,
    waveY: 1,
    waveYShift: 0,
    mixing: 0,
    grainMixer: 0.37,
    grainOverlay: 0.78,
  },
  {
    name: 'Sunset',
    sizing: objectSizing(),
    colors: ['#264653', '#9c2b2b', '#f4a261', '#ffffff'],
    positions: 0,
    waveX: 0.6,
    waveXShift: 0.7,
    waveY: 0.7,
    waveYShift: 0.7,
    mixing: 0.5,
    grainMixer: 0,
    grainOverlay: 0,
  },
  {
    name: 'Sea',
    sizing: objectSizing(),
    colors: ['#013b65', '#03738c', '#a3d3ff', '#f2faef'],
    positions: 0,
    waveX: 0.53,
    waveXShift: 0,
    waveY: 0.95,
    waveYShift: 0.64,
    mixing: 0.5,
    grainMixer: 0,
    grainOverlay: 0,
  },
];

interface Look {
  sizing: ShaderSizingUniforms;
  colors: string[];
  positions: number;
  waveX: number;
  waveXShift: number;
  waveY: number;
  waveYShift: number;
  mixing: number;
  grainMixer: number;
  grainOverlay: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_positions: p.positions,
    u_waveX: p.waveX,
    u_waveXShift: p.waveXShift,
    u_waveY: p.waveY,
    u_waveYShift: p.waveYShift,
    u_mixing: p.mixing,
    u_grainMixer: p.grainMixer,
    u_grainOverlay: p.grainOverlay,
    ...p.sizing,
  }) satisfies StaticMeshGradientUniforms;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      staticMeshGradientFragmentShader,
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
    rows.positions.set(p.positions);
    rows.waveX.set(p.waveX);
    rows.waveXShift.set(p.waveXShift);
    rows.waveY.set(p.waveY);
    rows.waveYShift.set(p.waveYShift);
    rows.mixing.set(p.mixing);
    rows.grainMixer.set(p.grainMixer);
    rows.grainOverlay.set(p.grainOverlay);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colors: colourList(stage.panel, 'colors', first.colors, { max: staticMeshGradientMeta.maxColorCount }, edit('colors')),
    positions: slider(stage.panel, 'positions', { min: 0, max: 100, step: 1, value: first.positions }, edit('positions')),
    waveX: slider(stage.panel, 'waveX', { min: 0, max: 1, value: first.waveX }, edit('waveX')),
    waveXShift: slider(stage.panel, 'waveXShift', { min: 0, max: 1, value: first.waveXShift }, edit('waveXShift')),
    waveY: slider(stage.panel, 'waveY', { min: 0, max: 1, value: first.waveY }, edit('waveY')),
    waveYShift: slider(stage.panel, 'waveYShift', { min: 0, max: 1, value: first.waveYShift }, edit('waveYShift')),
    mixing: slider(stage.panel, 'mixing', { min: 0, max: 1, value: first.mixing }, edit('mixing')),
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
