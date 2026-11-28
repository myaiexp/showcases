// Grain Gradient: shapes - 7 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  grainGradientFragmentShader,
  GrainGradientShapes,
  getShaderNoiseTexture,
  type GrainGradientUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing, patternSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';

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

const BASE: Look = {
  speed: 1,
  sizing: objectSizing(),
  colorBack: '#000000',
  colors: ['#7300ff', '#eba8ff', '#00bfff', '#2a00ff'],
  softness: 0.5,
  intensity: 0.5,
  noise: 0.25,
  shape: 'corners',
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  {
    label: 'wave',
    over: {
      sizing: patternSizing(),
      colorBack: '#000a0f',
      colors: ['#c4730b', '#bdad5f', '#d8ccc7'],
      softness: 0.7,
      intensity: 0.15,
      noise: 0.5,
      shape: 'wave',
    },
  },
  {
    label: 'dots',
    over: {
      sizing: patternSizing({ scale: 0.6 }),
      colorBack: '#0a0000',
      colors: ['#6f0000', '#0080ff', '#f2ebc9', '#33cc33'],
      softness: 1,
      intensity: 1,
      noise: 0.7,
      shape: 'dots',
    },
  },
  {
    label: 'truchet',
    over: {
      sizing: patternSizing(),
      colorBack: '#0a0000',
      colors: ['#6f2200', '#eabb7c', '#39b523'],
      softness: 0,
      intensity: 0.2,
      noise: 1,
      shape: 'truchet',
    },
  },
  { label: 'corners', over: {} },
  {
    label: 'ripple',
    over: {
      sizing: objectSizing({ scale: 0.5 }),
      colorBack: '#140a00',
      colors: ['#6f2d00', '#88ddae', '#2c0b1d'],
      noise: 0.5,
      shape: 'ripple',
    },
  },
  {
    label: 'blob',
    over: {
      sizing: objectSizing({ scale: 1.3 }),
      colorBack: '#0f0e18',
      colors: ['#3e6172', '#a49b74', '#568c50'],
      softness: 0,
      intensity: 0.15,
      noise: 0.5,
      shape: 'blob',
    },
  },
  { label: 'sphere', over: { shape: 'sphere' } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [1, 3, 5];

const mount: Mount = async (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'u_shape = GrainGradientShapes[shape]: wave, dots, truchet, corners, ripple, blob, sphere',
  });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        grainGradientFragmentShader,
        { ...uniformsOf(look), u_noiseTexture: noise },
        undefined,
        look.speed,
        0,
        stage.minPixelRatio,
        stage.maxPixelCount,
      ),
    ),
  );
  return () => stage.dispose();
};

export default mount;
