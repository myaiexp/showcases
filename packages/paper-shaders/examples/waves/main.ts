// Waves: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  wavesFragmentShader,
  type WavesUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { colour, heading, presets, slider } from '../../shared/panel.ts';

// The presets the React package ships (wavesPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    sizing: patternSizing({ scale: 0.6 }),
    colorFront: '#ffbb00',
    colorBack: '#000000',
    shape: 0,
    frequency: 0.5,
    amplitude: 0.5,
    spacing: 1.2,
    proportion: 0.1,
    softness: 0,
  },
  {
    name: 'Groovy',
    sizing: patternSizing({ scale: 5, rotation: 90 }),
    colorFront: '#fcfcee',
    colorBack: '#ff896b',
    shape: 3,
    frequency: 0.2,
    amplitude: 0.25,
    spacing: 1.17,
    proportion: 0.57,
    softness: 0,
  },
  {
    name: 'Tangled up',
    sizing: patternSizing({ scale: 0.5, rotation: 0 }),
    colorFront: '#133a41',
    colorBack: '#c2d8b6',
    shape: 2.07,
    frequency: 0.44,
    amplitude: 0.57,
    spacing: 1.05,
    proportion: 0.75,
    softness: 0,
  },
  {
    name: 'Wave ride',
    sizing: patternSizing({ scale: 1.7, rotation: 0 }),
    colorFront: '#fdffe6',
    colorBack: '#1f1f1f',
    shape: 2.25,
    frequency: 0.2,
    amplitude: 1,
    spacing: 1.25,
    proportion: 1,
    softness: 0,
  },
];

interface Look {
  sizing: ShaderSizingUniforms;
  colorBack: string;
  colorFront: string;
  amplitude: number;
  frequency: number;
  spacing: number;
  proportion: number;
  softness: number;
  shape: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_shape: p.shape,
    u_frequency: p.frequency,
    u_amplitude: p.amplitude,
    u_spacing: p.spacing,
    u_proportion: p.proportion,
    u_softness: p.softness,
    ...p.sizing,
  }) satisfies WavesUniforms;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      wavesFragmentShader,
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
    rows.colorBack.set(p.colorBack);
    rows.colorFront.set(p.colorFront);
    rows.amplitude.set(p.amplitude);
    rows.frequency.set(p.frequency);
    rows.spacing.set(p.spacing);
    rows.proportion.set(p.proportion);
    rows.softness.set(p.softness);
    rows.shape.set(p.shape);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    colorFront: colour(stage.panel, 'colorFront', first.colorFront, edit('colorFront')),
    amplitude: slider(stage.panel, 'amplitude', { min: 0, max: 1, value: first.amplitude }, edit('amplitude')),
    frequency: slider(stage.panel, 'frequency', { min: 0, max: 2, value: first.frequency }, edit('frequency')),
    spacing: slider(stage.panel, 'spacing', { min: 0, max: 2, value: first.spacing }, edit('spacing')),
    proportion: slider(stage.panel, 'proportion', { min: 0, max: 1, value: first.proportion }, edit('proportion')),
    softness: slider(stage.panel, 'softness', { min: 0, max: 1, value: first.softness }, edit('softness')),
    shape: slider(stage.panel, 'shape', { min: 0, max: 3, value: first.shape }, edit('shape')),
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
