// Grain Gradient: its 6 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  grainGradientFragmentShader,
  grainGradientMeta,
  GrainGradientShapes,
  getShaderNoiseTexture,
  type GrainGradientUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing, patternSizing } from '../../shared/sizing.ts';
import { colour, colourList, heading, presets, select, slider } from '../../shared/panel.ts';
import { loadImage } from '../../shared/images.ts';

// The presets the React package ships (grainGradientPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 1,
    sizing: objectSizing(),
    colorBack: '#000000',
    colors: ['#7300ff', '#eba8ff', '#00bfff', '#2a00ff'],
    softness: 0.5,
    intensity: 0.5,
    noise: 0.25,
    shape: 'corners',
  },
  {
    name: 'Wave',
    speed: 1,
    sizing: patternSizing(),
    colorBack: '#000a0f',
    colors: ['#c4730b', '#bdad5f', '#d8ccc7'],
    softness: 0.7,
    intensity: 0.15,
    noise: 0.5,
    shape: 'wave',
  },
  {
    name: 'Dots',
    speed: 1,
    sizing: patternSizing({ scale: 0.6 }),
    colorBack: '#0a0000',
    colors: ['#6f0000', '#0080ff', '#f2ebc9', '#33cc33'],
    softness: 1,
    intensity: 1,
    noise: 0.7,
    shape: 'dots',
  },
  {
    name: 'Truchet',
    speed: 1,
    sizing: patternSizing(),
    colorBack: '#0a0000',
    colors: ['#6f2200', '#eabb7c', '#39b523'],
    softness: 0,
    intensity: 0.2,
    noise: 1,
    shape: 'truchet',
  },
  {
    name: 'Ripple',
    speed: 1,
    sizing: objectSizing({ scale: 0.5 }),
    colorBack: '#140a00',
    colors: ['#6f2d00', '#88ddae', '#2c0b1d'],
    softness: 0.5,
    intensity: 0.5,
    noise: 0.5,
    shape: 'ripple',
  },
  {
    name: 'Blob',
    speed: 1,
    sizing: objectSizing({ scale: 1.3 }),
    colorBack: '#0f0e18',
    colors: ['#3e6172', '#a49b74', '#568c50'],
    softness: 0,
    intensity: 0.15,
    noise: 0.5,
    shape: 'blob',
  },
];

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  colorBack: string;
  softness: number;
  intensity: number;
  noise: number;
  shape: keyof typeof GrainGradientShapes;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_softness: p.softness,
    u_intensity: p.intensity,
    u_noise: p.noise,
    u_shape: GrainGradientShapes[p.shape],
    ...p.sizing,
  }) satisfies Omit<GrainGradientUniforms, 'u_noiseTexture'>;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      grainGradientFragmentShader,
      { ...uniformsOf(first), u_noiseTexture: noise },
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
    rows.colors.set(p.colors);
    rows.colorBack.set(p.colorBack);
    rows.softness.set(p.softness);
    rows.intensity.set(p.intensity);
    rows.noise.set(p.noise);
    rows.shape.set(p.shape);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colors: colourList(stage.panel, 'colors', first.colors, { max: grainGradientMeta.maxColorCount }, edit('colors')),
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    softness: slider(stage.panel, 'softness', { min: 0, max: 1, value: first.softness }, edit('softness')),
    intensity: slider(stage.panel, 'intensity', { min: 0, max: 1, value: first.intensity }, edit('intensity')),
    noise: slider(stage.panel, 'noise', { min: 0, max: 1, value: first.noise }, edit('noise')),
    shape: select(stage.panel, 'shape', Object.keys(GrainGradientShapes) as Look['shape'][], first.shape, edit('shape')),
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
