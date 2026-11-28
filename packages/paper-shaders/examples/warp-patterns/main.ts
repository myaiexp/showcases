// Warp: base patterns - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  warpFragmentShader,
  WarpPatterns,
  getShaderNoiseTexture,
  type WarpUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';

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

const BASE: Look = {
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
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'checks', over: {} },
  { label: 'stripes', over: { shapeScale: 0.3, shape: 'stripes' } },
  { label: 'edge', over: { shapeScale: 0.3, shape: 'edge' } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = async (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'u_shape = WarpPatterns[shape]',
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
        warpFragmentShader,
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
