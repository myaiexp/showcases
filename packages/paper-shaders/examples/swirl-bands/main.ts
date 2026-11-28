// Swirl: bands - 4 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  swirlFragmentShader,
  type SwirlUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';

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

const BASE: Look = {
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
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'bandCount 0', over: { bandCount: 0 } },
  { label: 'bandCount 2', over: { bandCount: 2 } },
  { label: 'bandCount 5', over: { bandCount: 5 } },
  { label: 'bandCount 10', over: { bandCount: 10 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 3];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'bandCount = 0, 2, 5, 10',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        swirlFragmentShader,
        uniformsOf(look),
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
