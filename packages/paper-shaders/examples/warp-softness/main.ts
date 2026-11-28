// Warp: softness - sweeping one uniform, live
import {
  ShaderMount,
  getShaderColorFromString,
  warpFragmentShader,
  WarpPatterns,
  getShaderNoiseTexture,
  type WarpUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { slider, toggle } from '../../shared/panel.ts';
import { loadImage } from '../../shared/images.ts';

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  proportion: number;
  softness: number;
  distortion: number;
  swirl: number;
  swirlIterations: number;
  shapeScale: number;
  shape: keyof typeof WarpPatterns;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_proportion: p.proportion,
    u_softness: p.softness,
    u_distortion: p.distortion,
    u_swirl: p.swirl,
    u_swirlIterations: p.swirlIterations,
    u_shapeScale: p.shapeScale,
    u_shape: WarpPatterns[p.shape],
    ...p.sizing,
  }) satisfies Omit<WarpUniforms, 'u_noiseTexture'>;

const BASE: Look = {
  speed: 2.5,
  sizing: patternSizing({ scale: 1.2, rotation: 44, offsetY: -0.3 }),
  colors: ['#111314', '#9faeab', '#f3fee7', '#f3fee7'],
  proportion: 0.05,
  softness: 0,
  distortion: 0.25,
  swirl: 0.8,
  swirlIterations: 10,
  shapeScale: 0.28,
  shape: 'checks',
};

const FROM = 0;
const TO = 1;
const PERIOD = 10; // seconds for there and back

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'softness sweeps 0 to 1 and back; drag the slider to take over' });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      warpFragmentShader,
      { ...uniformsOf(BASE), u_noiseTexture: noise },
      undefined,
      BASE.speed,
      0,
      stage.minPixelRatio,
      stage.maxPixelCount,
    ),
  );

  // The one library call this example is about: a partial setUniforms().
  const show = (v: number): void => {
    shader.setUniforms({ u_softness: v });
    const text = `softness = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'softness', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
