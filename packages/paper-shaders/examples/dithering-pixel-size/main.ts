// Dithering: pixel size - sweeping one uniform, live
import {
  ShaderMount,
  getShaderColorFromString,
  ditheringFragmentShader,
  DitheringShapes,
  DitheringTypes,
  type DitheringUniforms,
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
  shape: keyof typeof DitheringShapes;
  type: keyof typeof DitheringTypes;
  size: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_shape: DitheringShapes[p.shape],
    u_type: DitheringTypes[p.type],
    u_pxSize: p.size,
    ...p.sizing,
  }) satisfies DitheringUniforms;

const BASE: Look = {
  speed: 1,
  sizing: patternSizing({ scale: 0.6 }),
  colorBack: '#000000',
  colorFront: '#00b2ff',
  shape: 'sphere',
  type: '4x4',
  size: 2,
};

const FROM = 1;
const TO = 20;
const PERIOD = 14; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'size sweeps 1 to 20 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      ditheringFragmentShader,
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
    shader.setUniforms({ u_pxSize: v });
    const text = `size = ${v.toFixed(1)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(Math.round(raw / 0.5) * 0.5);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'size', { min: FROM, max: TO, step: 0.5, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
