// Simplex Noise: steps per colour - sweeping one uniform, live
import {
  ShaderMount,
  getShaderColorFromString,
  simplexNoiseFragmentShader,
  type SimplexNoiseUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { slider, toggle } from '../../shared/panel.ts';

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  stepsPerColor: number;
  softness: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_stepsPerColor: p.stepsPerColor,
    u_softness: p.softness,
    ...p.sizing,
  }) satisfies SimplexNoiseUniforms;

const BASE: Look = {
  speed: 0.5,
  sizing: patternSizing({ scale: 0.6 }),
  colors: ['#4449CF', '#FFD1E0', '#F94446', '#FFD36B', '#FFFFFF'],
  stepsPerColor: 2,
  softness: 0,
};

const FROM = 1;
const TO = 10;
const PERIOD = 30; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'stepsPerColor sweeps 1 to 10 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      simplexNoiseFragmentShader,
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
    shader.setUniforms({ u_stepsPerColor: v });
    const text = `stepsPerColor = ${v.toFixed(0)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(Math.round(raw / 1) * 1);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'stepsPerColor', { min: FROM, max: TO, step: 1, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
