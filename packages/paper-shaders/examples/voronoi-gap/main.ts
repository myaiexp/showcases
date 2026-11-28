// Voronoi: gap - sweeping one uniform, live
import {
  ShaderMount,
  getShaderColorFromString,
  voronoiFragmentShader,
  getShaderNoiseTexture,
  type VoronoiUniforms,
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
  colorGlow: string;
  colorGap: string;
  stepsPerColor: number;
  distortion: number;
  gap: number;
  glow: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_stepsPerColor: p.stepsPerColor,
    u_colorGlow: getShaderColorFromString(p.colorGlow),
    u_colorGap: getShaderColorFromString(p.colorGap),
    u_distortion: p.distortion,
    u_gap: p.gap,
    u_glow: p.glow,
    ...p.sizing,
  }) satisfies Omit<VoronoiUniforms, 'u_noiseTexture'>;

const BASE: Look = {
  speed: 0.5,
  sizing: patternSizing({ scale: 0.5 }),
  colors: ['#ff8247', '#ffe53d'],
  stepsPerColor: 3,
  colorGlow: '#ffffff',
  colorGap: '#2e0000',
  distortion: 0.4,
  gap: 0.04,
  glow: 0,
};

const FROM = 0;
const TO = 0.1;
const PERIOD = 10; // seconds for there and back

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'gap sweeps 0 to 0.1 and back; drag the slider to take over' });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      voronoiFragmentShader,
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
    shader.setUniforms({ u_gap: v });
    const text = `gap = ${v.toFixed(3)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(Math.round(raw / 0.002) * 0.002);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'gap', { min: FROM, max: TO, step: 0.002, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
