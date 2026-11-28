// Spiral: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  spiralFragmentShader,
  type SpiralUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { colour, heading, presets, slider } from '../../shared/panel.ts';

// The presets the React package ships (spiralPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 1,
    sizing: patternSizing({ scale: 1 }),
    colorBack: '#001429',
    colorFront: '#79D1FF',
    density: 1,
    distortion: 0,
    strokeWidth: 0.5,
    strokeTaper: 0,
    strokeCap: 0,
    noise: 0,
    noiseFrequency: 0,
    softness: 0,
  },
  {
    name: 'Jungle',
    speed: 0.75,
    sizing: patternSizing({ scale: 1.3 }),
    colorBack: '#a0ef2a',
    colorFront: '#288b18',
    density: 0.5,
    distortion: 0,
    strokeWidth: 0.5,
    strokeTaper: 0,
    strokeCap: 0,
    noise: 1,
    noiseFrequency: 0.25,
    softness: 0,
  },
  {
    name: 'Droplet',
    speed: 1,
    sizing: patternSizing(),
    colorBack: '#effafe',
    colorFront: '#bf40a0',
    density: 0.9,
    distortion: 0,
    strokeWidth: 0.75,
    strokeTaper: 0.18,
    strokeCap: 1,
    noise: 0.74,
    noiseFrequency: 0.33,
    softness: 0.02,
  },
  {
    name: 'Swirl',
    speed: 1,
    sizing: patternSizing({ scale: 0.45 }),
    colorBack: '#b3e6d9',
    colorFront: '#1a2b4d',
    density: 0.2,
    distortion: 0,
    strokeWidth: 0.5,
    strokeTaper: 0,
    strokeCap: 0,
    noise: 0,
    noiseFrequency: 0.3,
    softness: 0.5,
  },
];

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colorBack: string;
  colorFront: string;
  density: number;
  distortion: number;
  strokeWidth: number;
  strokeTaper: number;
  strokeCap: number;
  noise: number;
  noiseFrequency: number;
  softness: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_density: p.density,
    u_distortion: p.distortion,
    u_strokeWidth: p.strokeWidth,
    u_strokeTaper: p.strokeTaper,
    u_strokeCap: p.strokeCap,
    u_noiseFrequency: p.noiseFrequency,
    u_noise: p.noise,
    u_softness: p.softness,
    ...p.sizing,
  }) satisfies SpiralUniforms;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      spiralFragmentShader,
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
    rows.colorBack.set(p.colorBack);
    rows.colorFront.set(p.colorFront);
    rows.density.set(p.density);
    rows.distortion.set(p.distortion);
    rows.strokeWidth.set(p.strokeWidth);
    rows.strokeTaper.set(p.strokeTaper);
    rows.strokeCap.set(p.strokeCap);
    rows.noise.set(p.noise);
    rows.noiseFrequency.set(p.noiseFrequency);
    rows.softness.set(p.softness);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    colorFront: colour(stage.panel, 'colorFront', first.colorFront, edit('colorFront')),
    density: slider(stage.panel, 'density', { min: 0, max: 1, value: first.density }, edit('density')),
    distortion: slider(stage.panel, 'distortion', { min: 0, max: 1, value: first.distortion }, edit('distortion')),
    strokeWidth: slider(stage.panel, 'strokeWidth', { min: 0, max: 1, value: first.strokeWidth }, edit('strokeWidth')),
    strokeTaper: slider(stage.panel, 'strokeTaper', { min: 0, max: 1, value: first.strokeTaper }, edit('strokeTaper')),
    strokeCap: slider(stage.panel, 'strokeCap', { min: 0, max: 1, value: first.strokeCap }, edit('strokeCap')),
    noise: slider(stage.panel, 'noise', { min: 0, max: 1, value: first.noise }, edit('noise')),
    noiseFrequency: slider(stage.panel, 'noiseFrequency', { min: 0, max: 1, value: first.noiseFrequency }, edit('noiseFrequency')),
    softness: slider(stage.panel, 'softness', { min: 0, max: 1, value: first.softness }, edit('softness')),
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
