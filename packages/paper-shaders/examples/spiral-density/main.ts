// Spiral: density - sweeping one uniform, live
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
import { slider, toggle } from '../../shared/panel.ts';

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

const FROM = 0;
const TO = 1;
const PERIOD = 10; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'density sweeps 0 to 1 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      spiralFragmentShader,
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
    shader.setUniforms({ u_density: v });
    const text = `density = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'density', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
