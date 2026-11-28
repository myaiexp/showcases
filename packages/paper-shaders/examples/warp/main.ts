// Warp: its 6 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  warpFragmentShader,
  warpMeta,
  WarpPatterns,
  getShaderNoiseTexture,
  type WarpUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { colourList, heading, presets, select, slider } from '../../shared/panel.ts';
import { loadImage } from '../../shared/images.ts';

// The presets the React package ships (warpPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 1,
    sizing: patternSizing({ rotation: 0 }),
    colors: ['#121212', '#9470ff', '#121212', '#8838ff'],
    proportion: 0.45,
    softness: 1,
    distortion: 0.25,
    swirl: 0.8,
    swirlIterations: 10,
    shapeScale: 0.1,
    shape: 'checks',
  },
  {
    name: 'Cauldron Pot',
    speed: 10,
    sizing: patternSizing({ scale: 0.9, rotation: 160 }),
    colors: ['#a7e58b', '#324472', '#0a180d'],
    proportion: 0.64,
    softness: 1.5,
    distortion: 0.2,
    swirl: 0.86,
    swirlIterations: 7,
    shapeScale: 0.6,
    shape: 'edge',
  },
  {
    name: 'Live Ink',
    speed: 2.5,
    sizing: patternSizing({ scale: 1.2, rotation: 44, offsetY: -0.3 }),
    colors: ['#111314', '#9faeab', '#f3fee7', '#f3fee7'],
    proportion: 0.05,
    softness: 0,
    distortion: 0.25,
    swirl: 0.8,
    swirlIterations: 10,
    shapeScale: 0.28,
    shape: 'checks',
  },
  {
    name: 'Kelp',
    speed: 20,
    sizing: patternSizing({ scale: 0.8, rotation: 50 }),
    colors: ['#dbff8f', '#404f3e', '#091316'],
    proportion: 0.67,
    softness: 0,
    distortion: 0,
    swirl: 0.2,
    swirlIterations: 3,
    shapeScale: 1,
    shape: 'stripes',
  },
  {
    name: 'Nectar',
    speed: 4.2,
    sizing: patternSizing({ scale: 2, offsetY: 0.6, rotation: 0 }),
    colors: ['#151310', '#d3a86b', '#f0edea'],
    proportion: 0.24,
    softness: 1,
    distortion: 0.21,
    swirl: 0.57,
    swirlIterations: 10,
    shapeScale: 0.75,
    shape: 'edge',
  },
  {
    name: 'Passion',
    speed: 3,
    sizing: patternSizing({ scale: 2.5, rotation: 1.35 }),
    colors: ['#3b1515', '#954751', '#ffc085'],
    proportion: 0.5,
    softness: 1,
    distortion: 0.09,
    swirl: 0.9,
    swirlIterations: 6,
    shapeScale: 0.25,
    shape: 'checks',
  },
];

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  proportion: number;
  softness: number;
  distortion: number;
  swirl: number;
  swirlIterations: number;
  shapeScale: number;
  shape: keyof typeof WarpPatterns;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_proportion: p.proportion,
    u_softness: p.softness,
    u_distortion: p.distortion,
    u_swirl: p.swirl,
    u_swirlIterations: p.swirlIterations,
    u_shapeScale: p.shapeScale,
    u_shape: WarpPatterns[p.shape],
    ...p.sizing,
  }) satisfies Omit<WarpUniforms, 'u_noiseTexture'>;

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
      warpFragmentShader,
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
    rows.proportion.set(p.proportion);
    rows.softness.set(p.softness);
    rows.distortion.set(p.distortion);
    rows.swirl.set(p.swirl);
    rows.swirlIterations.set(p.swirlIterations);
    rows.shapeScale.set(p.shapeScale);
    rows.shape.set(p.shape);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colors: colourList(stage.panel, 'colors', first.colors, { max: warpMeta.maxColorCount }, edit('colors')),
    proportion: slider(stage.panel, 'proportion', { min: 0, max: 1, value: first.proportion }, edit('proportion')),
    softness: slider(stage.panel, 'softness', { min: 0, max: 1, value: first.softness }, edit('softness')),
    distortion: slider(stage.panel, 'distortion', { min: 0, max: 1, value: first.distortion }, edit('distortion')),
    swirl: slider(stage.panel, 'swirl', { min: 0, max: 1, value: first.swirl }, edit('swirl')),
    swirlIterations: slider(stage.panel, 'swirlIterations', { min: 2, max: 20, step: 1, value: first.swirlIterations }, edit('swirlIterations')),
    shapeScale: slider(stage.panel, 'shapeScale', { min: 0, max: 1, value: first.shapeScale }, edit('shapeScale')),
    shape: select(stage.panel, 'shape', Object.keys(WarpPatterns) as Look['shape'][], first.shape, edit('shape')),
    scale: slider(stage.panel, 'scale', { min: 0.01, max: 6, value: first.sizing.u_scale }, (v) => {
      look.sizing = { ...look.sizing, u_scale: v };
      shader.setUniforms({ u_scale: v });
    }),
    rotation: slider(stage.panel, 'rotation', { min: 0, max: 360, step: 1, value: first.sizing.u_rotation }, (v) => {
      look.sizing = { ...look.sizing, u_rotation: v };
      shader.setUniforms({ u_rotation: v });
    }),
    speed: slider(stage.panel, 'speed', { min: -2, max: 20, value: first.speed }, (v) => {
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
