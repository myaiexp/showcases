// Waves: spacing - sweeping one uniform, live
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
import { slider, toggle } from '../../shared/panel.ts';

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
  spacing: 1.2,
  proportion: 0.1,
  softness: 0,
};

const FROM = 0.3;
const TO = 2;
const PERIOD = 10; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'spacing sweeps 0.3 to 2 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      wavesFragmentShader,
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
    shader.setUniforms({ u_spacing: v });
    const text = `spacing = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'spacing', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
