// Swirl: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  swirlFragmentShader,
  swirlMeta,
  type SwirlUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { colour, colourList, heading, presets, slider } from '../../shared/panel.ts';

// The presets the React package ships (swirlPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 0.32,
    sizing: objectSizing(),
    colorBack: '#330000',
    colors: ['#ffd1d1', '#ff8a8a', '#660000'],
    bandCount: 4,
    twist: 0.1,
    center: 0.2,
    proportion: 0.5,
    softness: 0,
    noiseFrequency: 0.4,
    noise: 0.2,
  },
  {
    name: 'James Bond',
    speed: 1,
    sizing: objectSizing(),
    colorBack: '#E9E7DA',
    colors: ['#000000'],
    bandCount: 5,
    twist: 0.3,
    center: 0,
    proportion: 0,
    softness: 0,
    noiseFrequency: 0.5,
    noise: 0,
  },
  {
    name: 'Opening',
    speed: 0.5,
    sizing: objectSizing({ offsetX: -0.4, offsetY: 1, scale: 1 }),
    colorBack: '#ff8b61',
    colors: ['#fefff0', '#ffd8bd', '#ff8b61'],
    bandCount: 2,
    twist: 0.3,
    center: 0.2,
    proportion: 0.5,
    softness: 0,
    noiseFrequency: 0,
    noise: 0,
  },
  {
    name: 'Candy',
    speed: 1,
    sizing: objectSizing(),
    colorBack: '#ffcd66',
    colors: ['#6bbceb', '#d7b3ff', '#ff9fff'],
    bandCount: 2,
    twist: 0.15,
    center: 0.2,
    proportion: 0.5,
    softness: 1,
    noiseFrequency: 0.5,
    noise: 0,
  },
];

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  colorBack: string;
  bandCount: number;
  twist: number;
  center: number;
  proportion: number;
  softness: number;
  noise: number;
  noiseFrequency: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_bandCount: p.bandCount,
    u_twist: p.twist,
    u_center: p.center,
    u_proportion: p.proportion,
    u_softness: p.softness,
    u_noiseFrequency: p.noiseFrequency,
    u_noise: p.noise,
    ...p.sizing,
  }) satisfies SwirlUniforms;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      swirlFragmentShader,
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
    rows.colors.set(p.colors);
    rows.colorBack.set(p.colorBack);
    rows.bandCount.set(p.bandCount);
    rows.twist.set(p.twist);
    rows.center.set(p.center);
    rows.proportion.set(p.proportion);
    rows.softness.set(p.softness);
    rows.noise.set(p.noise);
    rows.noiseFrequency.set(p.noiseFrequency);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colors: colourList(stage.panel, 'colors', first.colors, { max: swirlMeta.maxColorCount }, edit('colors')),
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    bandCount: slider(stage.panel, 'bandCount', { min: 0, max: 15, step: 1, value: first.bandCount }, edit('bandCount')),
    twist: slider(stage.panel, 'twist', { min: 0, max: 1, value: first.twist }, edit('twist')),
    center: slider(stage.panel, 'center', { min: 0, max: 1, value: first.center }, edit('center')),
    proportion: slider(stage.panel, 'proportion', { min: 0, max: 1, value: first.proportion }, edit('proportion')),
    softness: slider(stage.panel, 'softness', { min: 0, max: 1, value: first.softness }, edit('softness')),
    noise: slider(stage.panel, 'noise', { min: 0, max: 1, value: first.noise }, edit('noise')),
    noiseFrequency: slider(stage.panel, 'noiseFrequency', { min: 0, max: 1, value: first.noiseFrequency }, edit('noiseFrequency')),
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
