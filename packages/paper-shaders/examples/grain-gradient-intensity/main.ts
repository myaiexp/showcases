// Grain Gradient: intensity - 3 panes side by side, one thing differs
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
import { objectSizing } from '../../shared/sizing.ts';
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
  { label: 'intensity 0', over: { intensity: 0 } },
  { label: 'intensity 0.5', over: {} },
  { label: 'intensity 1', over: { intensity: 1 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = async (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'intensity = 0, 0.5 and 1 (0 to 1)',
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
