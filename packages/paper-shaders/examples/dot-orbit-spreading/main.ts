// Dot Orbit: spreading - sweeping one uniform, live
import {
  ShaderMount,
  getShaderColorFromString,
  dotOrbitFragmentShader,
  getShaderNoiseTexture,
  type DotOrbitUniforms,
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
  colorBack: string;
  stepsPerColor: number;
  size: number;
  sizeRange: number;
  spreading: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_size: p.size,
    u_sizeRange: p.sizeRange,
    u_spreading: p.spreading,
    u_stepsPerColor: p.stepsPerColor,
    ...p.sizing,
  }) satisfies Omit<DotOrbitUniforms, 'u_noiseTexture'>;

const BASE: Look = {
  speed: 1.5,
  sizing: patternSizing(),
  colorBack: '#000000',
  colors: ['#ffc96b', '#ff6200', '#ff2f00', '#421100', '#1a0000'],
  stepsPerColor: 4,
  size: 1,
  sizeRange: 0,
  spreading: 1,
};

const FROM = 0;
const TO = 1;
const PERIOD = 10; // seconds for there and back

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: [''], hint: 'spreading sweeps 0 to 1 and back; drag the slider to take over' });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      dotOrbitFragmentShader,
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
    shader.setUniforms({ u_spreading: v });
    const text = `spreading = ${v.toFixed(2)}`;
    if (stage.caption && stage.caption.textContent !== text) stage.caption.textContent = text;
  };

  let sweeping = true;
  stage.loop((t) => {
    if (!sweeping) return;
    const raw = FROM + (TO - FROM) * (0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / PERIOD));
    show(raw);
  });
  const auto = toggle(stage.panel, 'sweep', true, (on) => (sweeping = on));
  slider(stage.panel, 'spreading', { min: FROM, max: TO, step: 0.01, value: FROM }, (v) => {
    sweeping = false;
    auto.set(false);
    show(v);
  });
  return () => stage.dispose();
};

export default mount;
