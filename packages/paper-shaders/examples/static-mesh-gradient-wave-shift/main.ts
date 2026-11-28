// Static Mesh Gradient: wave shift - sweeping one uniform, live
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
import { slider, toggle } from '../../shared/panel.ts';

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
  sizing: objectSizing({ rotation: 270 }),
  colors: ['#ffad0a', '#6200ff', '#e2a3ff', '#ff99fd'],
  positions: 2,
  waveX: 1,
  waveXShift: 0.6,
  waveY: 1,
  waveYShift: 0.21,
  mixing: 0.93,
  grainMixer: 0,
  grainOverlay: 0,
};

const FROM = 0;
const TO = 1;
const PERIOD = 12; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'waveXShift sweeps 0 to 1 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      staticMeshGradientFragmentShader,
      uniformsOf(BASE),
      undefined,
      0,
      0,
      stage.minPixelRatio,
      stage.maxPixelCount,
    ),
  );

  // The one library call this example is about: a partial setUniforms().
  const show = (v: number): void => {
    shader.setUniforms({ u_waveXShift: v });
    const text = `waveXShift = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'waveXShift', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
