// Waves: proportion - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  wavesFragmentShader,
  type WavesUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';

interface Look {
  sizing: ShaderSizingUniforms;
  colorBack: string;
  colorFront: string;
  amplitude: number;
  frequency: number;
  spacing: number;
  proportion: number;
  softness: number;
  shape: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_shape: p.shape,
    u_frequency: p.frequency,
    u_amplitude: p.amplitude,
    u_spacing: p.spacing,
    u_proportion: p.proportion,
    u_softness: p.softness,
    ...p.sizing,
  }) satisfies WavesUniforms;

const BASE: Look = {
  sizing: patternSizing({ scale: 0.6 }),
  colorFront: '#ffbb00',
  colorBack: '#000000',
  shape: 0,
  frequency: 0.5,
  amplitude: 0.5,
  spacing: 1,
  proportion: 0.1,
  softness: 0,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'proportion 0.15', over: { proportion: 0.15 } },
  { label: 'proportion 0.5', over: { proportion: 0.5 } },
  { label: 'proportion 0.85', over: { proportion: 0.85, softness: 0.8 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'proportion 0.15, 0.5, 0.85; the last also has softness 0.8 (its edges blur)',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        wavesFragmentShader,
        uniformsOf(look),
        undefined,
        0,
        0,
        stage.minPixelRatio,
        stage.maxPixelCount,
      ),
    ),
  );

  // The picture is still, so a card turns every pane slowly to stay alive.
  if (stage.preview) {
    stage.loop((t) => shaders.forEach((s, i) => s.setUniforms({ u_rotation: looks[i]!.sizing.u_rotation + t * 12 })));
  }
  return () => stage.dispose();
};

export default mount;
