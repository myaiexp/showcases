// Static Radial Gradient: falloff - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  staticRadialGradientFragmentShader,
  type StaticRadialGradientUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';

interface Look {
  sizing: ShaderSizingUniforms;
  colors: string[];
  colorBack: string;
  radius: number;
  focalDistance: number;
  focalAngle: number;
  falloff: number;
  mixing: number;
  distortion: number;
  distortionShift: number;
  distortionFreq: number;
  grainMixer: number;
  grainOverlay: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_radius: p.radius,
    u_focalDistance: p.focalDistance,
    u_focalAngle: p.focalAngle,
    u_falloff: p.falloff,
    u_mixing: p.mixing,
    u_distortion: p.distortion,
    u_distortionShift: p.distortionShift,
    u_distortionFreq: p.distortionFreq,
    u_grainMixer: p.grainMixer,
    u_grainOverlay: p.grainOverlay,
    ...p.sizing,
  }) satisfies StaticRadialGradientUniforms;

const BASE: Look = {
  sizing: objectSizing({ scale: 1 }),
  colorBack: '#264653',
  colors: ['#9c2b2b', '#f4a261', '#ffffff'],
  radius: 1,
  focalDistance: 0,
  focalAngle: 0,
  falloff: 0,
  mixing: 1,
  distortion: 0,
  distortionShift: 0,
  distortionFreq: 12,
  grainMixer: 0,
  grainOverlay: 0,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'falloff -0.8', over: { falloff: -0.8 } },
  { label: 'falloff 0', over: {} },
  { label: 'falloff 0.8', over: { falloff: 0.8 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'falloff = -0.8, 0 and 0.8',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        staticRadialGradientFragmentShader,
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
