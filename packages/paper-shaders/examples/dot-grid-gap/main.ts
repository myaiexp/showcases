// Dot Grid: gap - sweeping one uniform, live
import {
  ShaderMount,
  getShaderColorFromString,
  dotGridFragmentShader,
  DotGridShapes,
  type DotGridUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { slider, toggle } from '../../shared/panel.ts';

interface Look {
  sizing: ShaderSizingUniforms;
  colorBack: string;
  colorFill: string;
  colorStroke: string;
  shape: keyof typeof DotGridShapes;
  size: number;
  gapX: number;
  gapY: number;
  strokeWidth: number;
  sizeRange: number;
  opacityRange: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colorFill: getShaderColorFromString(p.colorFill),
    u_colorStroke: getShaderColorFromString(p.colorStroke),
    u_dotSize: p.size,
    u_gapX: p.gapX,
    u_gapY: p.gapY,
    u_strokeWidth: p.strokeWidth,
    u_sizeRange: p.sizeRange,
    u_opacityRange: p.opacityRange,
    u_shape: DotGridShapes[p.shape],
    ...p.sizing,
  }) satisfies DotGridUniforms;

const BASE: Look = {
  sizing: patternSizing(),
  colorBack: '#204030',
  colorFill: '#000000',
  colorStroke: '#bd955b',
  size: 6,
  gapX: 32,
  gapY: 32,
  strokeWidth: 1,
  sizeRange: 0,
  opacityRange: 0,
  shape: 'diamond',
};

const FROM = 8;
const TO = 80;
const PERIOD = 12; // seconds for there and back

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'gap sweeps 8 to 80 and back; drag the slider to take over' });
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      dotGridFragmentShader,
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
    shader.setUniforms({ u_gapX: v, u_gapY: v });
    const text = `gap = ${v.toFixed(0)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(Math.round(raw / 1) * 1);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'gap', { min: FROM, max: TO, step: 1, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
