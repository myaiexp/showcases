// Mesh Gradient: grain - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  meshGradientFragmentShader,
  type MeshGradientUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  distortion: number;
  swirl: number;
  grainMixer: number;
  grainOverlay: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_distortion: p.distortion,
    u_swirl: p.swirl,
    u_grainMixer: p.grainMixer,
    u_grainOverlay: p.grainOverlay,
    ...p.sizing,
  }) satisfies MeshGradientUniforms;

const BASE: Look = {
  speed: 0.3,
  sizing: objectSizing(),
  colors: ['#bcecf6', '#00aaff', '#00f7ff', '#ffd447'],
  distortion: 0.8,
  swirl: 0.35,
  grainMixer: 0,
  grainOverlay: 0,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'no grain', over: {} },
  { label: 'grainMixer 1', over: { grainMixer: 1 } },
  { label: 'grainOverlay 1', over: { grainOverlay: 1 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'grainMixer 1 mixes the colours with noise; grainOverlay 1 adds a speckle layer',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        meshGradientFragmentShader,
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
