// Voronoi: distortion - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  voronoiFragmentShader,
  getShaderNoiseTexture,
  type VoronoiUniforms,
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

const BASE: Look = {
  speed: 0.5,
  sizing: patternSizing({ scale: 0.5 }),
  colors: ['#ff8247', '#ffe53d'],
  stepsPerColor: 3,
  colorGlow: '#ffffff',
  colorGap: '#2e0000',
  distortion: 0.4,
  gap: 0.04,
  glow: 0,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'distortion 0', over: { distortion: 0 } },
  { label: 'distortion 0.25', over: { distortion: 0.25 } },
  { label: 'distortion 0.5', over: { distortion: 0.5 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = async (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'distortion = 0, 0.25, 0.5 (0 to 0.5)',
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
        voronoiFragmentShader,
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
