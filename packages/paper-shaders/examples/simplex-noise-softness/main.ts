// Simplex Noise: softness - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  simplexNoiseFragmentShader,
  type SimplexNoiseUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  stepsPerColor: number;
  softness: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_stepsPerColor: p.stepsPerColor,
    u_softness: p.softness,
    ...p.sizing,
  }) satisfies SimplexNoiseUniforms;

const BASE: Look = {
  speed: 0.5,
  sizing: patternSizing({ scale: 0.6 }),
  colors: ['#4449CF', '#FFD1E0', '#F94446', '#FFD36B', '#FFFFFF'],
  stepsPerColor: 2,
  softness: 0,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'softness 0', over: {} },
  { label: 'softness 0.5', over: { softness: 0.5 } },
  { label: 'softness 1', over: { softness: 1 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'softness = 0, 0.5, 1',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        simplexNoiseFragmentShader,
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
