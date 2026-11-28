// Static Radial Gradient: focal point - sweeping one uniform, live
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
import { slider, toggle } from '../../shared/panel.ts';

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
  colorBack: '#000000',
  colors: ['#00bbff', '#00ffe1', '#ffffff'],
  radius: 1,
  focalDistance: 0.99,
  focalAngle: 0,
  falloff: 0.24,
  mixing: 0.5,
  distortion: 0,
  distortionShift: 0,
  distortionFreq: 12,
  grainMixer: 0,
  grainOverlay: 0,
};

const FROM = 0;
const TO = 360;
const PERIOD = 12; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'focalAngle sweeps 0 to 360 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      staticRadialGradientFragmentShader,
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
    shader.setUniforms({ u_focalAngle: v });
    const text = `focalAngle = ${v.toFixed(0)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(Math.round(raw / 1) * 1);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'focalAngle', { min: FROM, max: TO, step: 1, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
