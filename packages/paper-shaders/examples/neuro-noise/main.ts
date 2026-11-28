// Neuro Noise: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  neuroNoiseFragmentShader,
  type NeuroNoiseUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { colour, heading, presets, slider } from '../../shared/panel.ts';

// The presets the React package ships (neuroNoisePresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 1,
    sizing: patternSizing(),
    colorFront: '#ffffff',
    colorMid: '#47a6ff',
    colorBack: '#000000',
    brightness: 0.05,
    contrast: 0.3,
  },
  {
    name: 'Sensation',
    speed: 1,
    sizing: patternSizing({ scale: 3 }),
    colorFront: '#00c8ff',
    colorMid: '#fbff00',
    colorBack: '#8b42ff',
    brightness: 0.19,
    contrast: 0.12,
  },
  {
    name: 'Bloodstream',
    speed: 1,
    sizing: patternSizing({ scale: 0.7 }),
    colorFront: '#ff0000',
    colorMid: '#ff0000',
    colorBack: '#ffffff',
    brightness: 0.24,
    contrast: 0.17,
  },
  {
    name: 'Ghost',
    speed: 1,
    sizing: patternSizing({ scale: 0.55 }),
    colorFront: '#ffffff',
    colorMid: '#000000',
    colorBack: '#ffffff',
    brightness: 0,
    contrast: 1,
  },
];

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colorFront: string;
  colorMid: string;
  colorBack: string;
  brightness: number;
  contrast: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_colorMid: getShaderColorFromString(p.colorMid),
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_brightness: p.brightness,
    u_contrast: p.contrast,
    ...p.sizing,
  }) satisfies NeuroNoiseUniforms;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      neuroNoiseFragmentShader,
      uniformsOf(first),
      undefined,
      first.speed,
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
    shader.setSpeed(p.speed);
    rows.colorFront.set(p.colorFront);
    rows.colorMid.set(p.colorMid);
    rows.colorBack.set(p.colorBack);
    rows.brightness.set(p.brightness);
    rows.contrast.set(p.contrast);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colorFront: colour(stage.panel, 'colorFront', first.colorFront, edit('colorFront')),
    colorMid: colour(stage.panel, 'colorMid', first.colorMid, edit('colorMid')),
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    brightness: slider(stage.panel, 'brightness', { min: 0, max: 1, value: first.brightness }, edit('brightness')),
    contrast: slider(stage.panel, 'contrast', { min: 0, max: 1, value: first.contrast }, edit('contrast')),
    scale: slider(stage.panel, 'scale', { min: 0.01, max: 6, value: first.sizing.u_scale }, (v) => {
      look.sizing = { ...look.sizing, u_scale: v };
      shader.setUniforms({ u_scale: v });
    }),
    rotation: slider(stage.panel, 'rotation', { min: 0, max: 360, step: 1, value: first.sizing.u_rotation }, (v) => {
      look.sizing = { ...look.sizing, u_rotation: v };
      shader.setUniforms({ u_rotation: v });
    }),
    speed: slider(stage.panel, 'speed', { min: -2, max: 3, value: first.speed }, (v) => {
      look.speed = v;
      shader.setSpeed(v);
    }),
  };

  // A card has no buttons: it steps through the presets on its own.
  if (stage.preview) {
    let i = 0;
    stage.every(3500, () => show((i = (i + 1) % PRESETS.length)));
  }
  return () => stage.dispose();
};

export default mount;
