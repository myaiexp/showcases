// Static Mesh Gradient: mixing - 3 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  staticMeshGradientFragmentShader,
  type StaticMeshGradientUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';

interface Look {
  sizing: ShaderSizingUniforms;
  colors: string[];
  positions: number;
  waveX: number;
  waveXShift: number;
  waveY: number;
  waveYShift: number;
  mixing: number;
  grainMixer: number;
  grainOverlay: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_positions: p.positions,
    u_waveX: p.waveX,
    u_waveXShift: p.waveXShift,
    u_waveY: p.waveY,
    u_waveYShift: p.waveYShift,
    u_mixing: p.mixing,
    u_grainMixer: p.grainMixer,
    u_grainOverlay: p.grainOverlay,
    ...p.sizing,
  }) satisfies StaticMeshGradientUniforms;

const BASE: Look = {
  sizing: objectSizing(),
  colors: ['#264653', '#9c2b2b', '#f4a261', '#ffffff'],
  positions: 0,
  waveX: 0.6,
  waveXShift: 0.7,
  waveY: 0.7,
  waveYShift: 0.7,
  mixing: 0.5,
  grainMixer: 0,
  grainOverlay: 0,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'mixing 0', over: { mixing: 0 } },
  { label: 'mixing 0.5', over: {} },
  { label: 'mixing 1', over: { mixing: 1 } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 2];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'mixing = 0 (hard stripes), 0.5 (smooth), 1 (gradual)',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        staticMeshGradientFragmentShader,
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
