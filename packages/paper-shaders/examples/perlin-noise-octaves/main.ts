// Perlin Noise: octaves - sweeping one uniform, live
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
  speed: 0.5,
  sizing: patternSizing(),
  colorBack: '#632ad5',
  colorFront: '#fccff7',
  proportion: 0.35,
  softness: 0.2,
  octaveCount: 1,
  persistence: 0.6,
  lacunarity: 2,
};

const FROM = 1;
const TO = 8;
const PERIOD = 24; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'octaveCount sweeps 1 to 8 and back; drag the slider to take over' });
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
    shader.setUniforms({ u_octaveCount: v });
    const text = `octaveCount = ${v.toFixed(0)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(Math.round(raw / 1) * 1);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'octaveCount', { min: FROM, max: TO, step: 1, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
