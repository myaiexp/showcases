// Voronoi: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  voronoiFragmentShader,
  voronoiMeta,
  getShaderNoiseTexture,
  type VoronoiUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { colour, colourList, heading, presets, slider } from '../../shared/panel.ts';
import { loadImage } from '../../shared/images.ts';

// The presets the React package ships (voronoiPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 0.5,
    sizing: patternSizing({ scale: 0.5 }),
    colors: ['#ff8247', '#ffe53d'],
    stepsPerColor: 3,
    colorGlow: '#ffffff',
    colorGap: '#2e0000',
    distortion: 0.4,
    gap: 0.04,
    glow: 0,
  },
  {
    name: 'Lights',
    speed: 0.5,
    sizing: patternSizing({ scale: 3.3 }),
    colors: ['#fffffffc', '#bbff00', '#00ffff'],
    stepsPerColor: 2,
    colorGlow: '#ff00d0',
    colorGap: '#ff00d0',
    distortion: 0.38,
    gap: 0,
    glow: 1,
  },
  {
    name: 'Cells',
    speed: 0.5,
    sizing: patternSizing({ scale: 0.5 }),
    colors: ['#ffffff'],
    stepsPerColor: 1,
    colorGlow: '#ffffff',
    colorGap: '#000000',
    distortion: 0.5,
    gap: 0.03,
    glow: 0.8,
  },
  {
    name: 'Bubbles',
    speed: 0.5,
    sizing: patternSizing({ scale: 0.75 }),
    colors: ['#83c9fb'],
    stepsPerColor: 1,
    colorGlow: '#ffffff',
    colorGap: '#ffffff',
    distortion: 0.4,
    gap: 0,
    glow: 1,
  },
];

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  colorGlow: string;
  colorGap: string;
  stepsPerColor: number;
  distortion: number;
  gap: number;
  glow: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_stepsPerColor: p.stepsPerColor,
    u_colorGlow: getShaderColorFromString(p.colorGlow),
    u_colorGap: getShaderColorFromString(p.colorGap),
    u_distortion: p.distortion,
    u_gap: p.gap,
    u_glow: p.glow,
    ...p.sizing,
  }) satisfies Omit<VoronoiUniforms, 'u_noiseTexture'>;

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
      voronoiFragmentShader,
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
    rows.colorGlow.set(p.colorGlow);
    rows.colorGap.set(p.colorGap);
    rows.stepsPerColor.set(p.stepsPerColor);
    rows.distortion.set(p.distortion);
    rows.gap.set(p.gap);
    rows.glow.set(p.glow);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colors: colourList(stage.panel, 'colors', first.colors, { max: voronoiMeta.maxColorCount }, edit('colors')),
    colorGlow: colour(stage.panel, 'colorGlow', first.colorGlow, edit('colorGlow')),
    colorGap: colour(stage.panel, 'colorGap', first.colorGap, edit('colorGap')),
    stepsPerColor: slider(stage.panel, 'stepsPerColor', { min: 1, max: 3, step: 1, value: first.stepsPerColor }, edit('stepsPerColor')),
    distortion: slider(stage.panel, 'distortion', { min: 0, max: 0.5, value: first.distortion }, edit('distortion')),
    gap: slider(stage.panel, 'gap', { min: 0, max: 0.1, step: 0.005, value: first.gap }, edit('gap')),
    glow: slider(stage.panel, 'glow', { min: 0, max: 1, value: first.glow }, edit('glow')),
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
