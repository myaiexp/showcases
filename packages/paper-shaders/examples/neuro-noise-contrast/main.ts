// Neuro Noise: contrast - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  neuroNoiseFragmentShader,
  type NeuroNoiseUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colorFront: string;
  colorMid: string;
  colorBack: string;
  brightness: number;
  contrast: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_colorMid: getShaderColorFromString(p.colorMid),
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_brightness: p.brightness,
    u_contrast: p.contrast,
    ...p.sizing,
  }) satisfies NeuroNoiseUniforms;

const BASE: Look = {
  speed: 1,
  sizing: patternSizing({ scale: 0.7 }),
  colorFront: '#ff0000',
  colorMid: '#ff0000',
  colorBack: '#ffffff',
  brightness: 0.24,
  contrast: 0.17,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'contrast 0', over: { contrast: 0 } },
  { label: 'contrast 0.17', over: {} },
  { label: 'contrast 0.6', over: { contrast: 0.6 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'contrast = 0, 0.17, 0.6',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        neuroNoiseFragmentShader,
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
