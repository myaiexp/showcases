// Spiral: stroke - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  spiralFragmentShader,
  type SpiralUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colorBack: string;
  colorFront: string;
  density: number;
  distortion: number;
  strokeWidth: number;
  strokeTaper: number;
  strokeCap: number;
  noise: number;
  noiseFrequency: number;
  softness: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_density: p.density,
    u_distortion: p.distortion,
    u_strokeWidth: p.strokeWidth,
    u_strokeTaper: p.strokeTaper,
    u_strokeCap: p.strokeCap,
    u_noiseFrequency: p.noiseFrequency,
    u_noise: p.noise,
    u_softness: p.softness,
    ...p.sizing,
  }) satisfies SpiralUniforms;

const BASE: Look = {
  speed: 1,
  sizing: patternSizing({ scale: 1 }),
  colorBack: '#001429',
  colorFront: '#79D1FF',
  density: 1,
  distortion: 0,
  strokeWidth: 0.5,
  strokeTaper: 0,
  strokeCap: 0,
  noise: 0,
  noiseFrequency: 0,
  softness: 0,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'strokeWidth 0.2', over: { strokeWidth: 0.2 } },
  { label: 'strokeWidth 0.8', over: { strokeWidth: 0.8 } },
  { label: 'taper 1, cap 1', over: { strokeWidth: 0.3, strokeTaper: 1, strokeCap: 1 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'width 0.2; width 0.8; width 0.3 with strokeTaper 1 and strokeCap 1',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        spiralFragmentShader,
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
