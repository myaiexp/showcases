// Neuro Noise: brightness - sweeping one uniform, live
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
import { slider, toggle } from '../../shared/panel.ts';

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
  sizing: patternSizing(),
  colorFront: '#ffffff',
  colorMid: '#47a6ff',
  colorBack: '#000000',
  brightness: 0.05,
  contrast: 0.3,
};

const FROM = 0;
const TO = 0.4;
const PERIOD = 10; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'brightness sweeps 0 to 0.4 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      neuroNoiseFragmentShader,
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
    shader.setUniforms({ u_brightness: v });
    const text = `brightness = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'brightness', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
