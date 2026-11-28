// Perlin Noise: proportion - sweeping one uniform, live
import {
  ShaderMount,
  getShaderColorFromString,
  perlinNoiseFragmentShader,
  type PerlinNoiseUniforms,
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
  proportion: number;
  softness: number;
  octaveCount: number;
  persistence: number;
  lacunarity: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_proportion: p.proportion,
    u_softness: p.softness,
    u_octaveCount: p.octaveCount,
    u_persistence: p.persistence,
    u_lacunarity: p.lacunarity,
    ...p.sizing,
  }) satisfies PerlinNoiseUniforms;

const BASE: Look = {
  speed: 0.4,
  sizing: patternSizing({ scale: 5 }),
  colorBack: '#2d69d4',
  colorFront: '#d1eefc',
  proportion: 0.42,
  softness: 0,
  octaveCount: 2,
  persistence: 0.55,
  lacunarity: 1.8,
};

const FROM = 0.1;
const TO = 0.9;
const PERIOD = 10; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'proportion sweeps 0.1 to 0.9 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      perlinNoiseFragmentShader,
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
    shader.setUniforms({ u_proportion: v });
    const text = `proportion = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'proportion', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
