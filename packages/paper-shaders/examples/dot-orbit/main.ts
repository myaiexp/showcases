// Dot Orbit: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  dotOrbitFragmentShader,
  dotOrbitMeta,
  getShaderNoiseTexture,
  type DotOrbitUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { colour, colourList, heading, presets, slider } from '../../shared/panel.ts';
import { loadImage } from '../../shared/images.ts';

// The presets the React package ships (dotOrbitPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 1.5,
    sizing: patternSizing(),
    colorBack: '#000000',
    colors: ['#ffc96b', '#ff6200', '#ff2f00', '#421100', '#1a0000'],
    stepsPerColor: 4,
    size: 1,
    sizeRange: 0,
    spreading: 1,
  },
  {
    name: 'Bubbles',
    speed: 0.4,
    sizing: patternSizing({ scale: 1.64 }),
    colorBack: '#989CA4',
    colors: ['#D0D2D5'],
    stepsPerColor: 2,
    size: 0.9,
    sizeRange: 0.7,
    spreading: 1,
  },
  {
    name: 'Shine',
    speed: 0.1,
    sizing: patternSizing({ scale: 0.4 }),
    colorBack: '#000000',
    colors: ['#ffffff', '#006aff', '#fff675'],
    stepsPerColor: 4,
    size: 0.3,
    sizeRange: 0.2,
    spreading: 1,
  },
  {
    name: 'Hallucinatory',
    speed: 5,
    sizing: patternSizing({ scale: 0.5 }),
    colorBack: '#ffe500',
    colors: ['#000000'],
    stepsPerColor: 2,
    size: 0.65,
    sizeRange: 0,
    spreading: 0.3,
  },
];

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  colorBack: string;
  stepsPerColor: number;
  size: number;
  sizeRange: number;
  spreading: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_size: p.size,
    u_sizeRange: p.sizeRange,
    u_spreading: p.spreading,
    u_stepsPerColor: p.stepsPerColor,
    ...p.sizing,
  }) satisfies Omit<DotOrbitUniforms, 'u_noiseTexture'>;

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
      dotOrbitFragmentShader,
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
    rows.stepsPerColor.set(p.stepsPerColor);
    rows.size.set(p.size);
    rows.sizeRange.set(p.sizeRange);
    rows.spreading.set(p.spreading);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colors: colourList(stage.panel, 'colors', first.colors, { max: dotOrbitMeta.maxColorCount }, edit('colors')),
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    stepsPerColor: slider(stage.panel, 'stepsPerColor', { min: 1, max: 4, step: 1, value: first.stepsPerColor }, edit('stepsPerColor')),
    size: slider(stage.panel, 'size', { min: 0, max: 1, value: first.size }, edit('size')),
    sizeRange: slider(stage.panel, 'sizeRange', { min: 0, max: 1, value: first.sizeRange }, edit('sizeRange')),
    spreading: slider(stage.panel, 'spreading', { min: 0, max: 1, value: first.spreading }, edit('spreading')),
    scale: slider(stage.panel, 'scale', { min: 0.01, max: 6, value: first.sizing.u_scale }, (v) => {
      look.sizing = { ...look.sizing, u_scale: v };
      shader.setUniforms({ u_scale: v });
    }),
    rotation: slider(stage.panel, 'rotation', { min: 0, max: 360, step: 1, value: first.sizing.u_rotation }, (v) => {
      look.sizing = { ...look.sizing, u_rotation: v };
      shader.setUniforms({ u_rotation: v });
    }),
    speed: slider(stage.panel, 'speed', { min: -2, max: 5, value: first.speed }, (v) => {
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
