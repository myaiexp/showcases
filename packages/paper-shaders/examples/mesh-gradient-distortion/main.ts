// Mesh Gradient: distortion - sweeping one uniform, live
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
import { slider, toggle } from '../../shared/panel.ts';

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
  speed: 1,
  sizing: objectSizing(),
  colors: ['#e0eaff', '#241d9a', '#f75092', '#9f50d3'],
  distortion: 0.8,
  swirl: 0.1,
  grainMixer: 0,
  grainOverlay: 0,
};

const FROM = 0;
const TO = 1;
const PERIOD = 10; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'distortion sweeps 0 to 1 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      meshGradientFragmentShader,
      uniformsOf(BASE),
      undefined,
      BASE.speed,
      0,
      stage.minPixelRatio,
      stage.maxPixelCount,
    ),
  );

  // The one library call this example is about: a partial setUniforms().
  const show = (v: number): void => {
    shader.setUniforms({ u_distortion: v });
    const text = `distortion = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'distortion', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
