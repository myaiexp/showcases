// Swirl: twist - sweeping one uniform, live
import {
  ShaderMount,
  getShaderColorFromString,
  swirlFragmentShader,
  type SwirlUniforms,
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
  colorBack: string;
  bandCount: number;
  twist: number;
  center: number;
  proportion: number;
  softness: number;
  noise: number;
  noiseFrequency: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_bandCount: p.bandCount,
    u_twist: p.twist,
    u_center: p.center,
    u_proportion: p.proportion,
    u_softness: p.softness,
    u_noiseFrequency: p.noiseFrequency,
    u_noise: p.noise,
    ...p.sizing,
  }) satisfies SwirlUniforms;

const BASE: Look = {
  speed: 0.32,
  sizing: objectSizing(),
  colorBack: '#330000',
  colors: ['#ffd1d1', '#ff8a8a', '#660000'],
  bandCount: 4,
  twist: 0.1,
  center: 0.2,
  proportion: 0.5,
  softness: 0,
  noiseFrequency: 0.4,
  noise: 0.2,
};

const FROM = 0;
const TO = 1;
const PERIOD = 10; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'twist sweeps 0 to 1 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      swirlFragmentShader,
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
    shader.setUniforms({ u_twist: v });
    const text = `twist = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'twist', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
