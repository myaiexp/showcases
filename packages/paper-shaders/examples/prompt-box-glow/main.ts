// A chat prompt box framed by a pulsing border
import {
  ShaderMount,
  PulsingBorderAspectRatios,
  getShaderColorFromString,
  getShaderNoiseTexture,
  pulsingBorderFragmentShader,
  type PulsingBorderUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 260, panel: false, hint: 'Focus the box: the border speeds up and the glow swells.' });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();

  const input = h('textarea', { class: 'prompt', rows: '3', placeholder: 'Ask anything…' });
  const send = h('button', { class: 'send', type: 'button', title: 'send' }, '↑');
  stage.box.append(h('div', { class: 'frame' }, input, send));

  const colors = ['#0dc1fd', '#d915ef', '#ff3f2ecc'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#0b0b10'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    // `auto` follows the element's own aspect ratio, so the frame hugs the wide box.
    u_aspectRatio: PulsingBorderAspectRatios.auto,
    u_roundness: 0.35,
    u_thickness: 0.06,
    u_marginLeft: 0.02,
    u_marginRight: 0.02,
    u_marginTop: 0.06,
    u_marginBottom: 0.06,
    u_softness: 0.75,
    u_intensity: 0.2,
    u_bloom: 0.25,
    u_spots: 4,
    u_spotSize: 0.5,
    u_pulse: 0.25,
    u_smoke: 0.3,
    u_smokeSize: 0.6,
    u_noiseTexture: noise,
    ...objectSizing(),
  } satisfies PulsingBorderUniforms;
  const border = stage.own(
    new ShaderMount(stage.box, pulsingBorderFragmentShader, uniforms, undefined, 0.6, 0, stage.minPixelRatio, stage.maxPixelCount),
  );

  // Focus is a state change, so it is two uniform writes and a speed.
  const wake = (on: boolean): void => {
    border.setUniforms({ u_bloom: on ? 0.7 : 0.25, u_smoke: on ? 0.6 : 0.3 });
    border.setSpeed(on ? 1.6 : 0.6);
  };
  input.addEventListener('focus', () => wake(true));
  input.addEventListener('blur', () => wake(false));
  // A card can't be focused: it breathes between the two states instead.
  if (stage.preview) {
    let on = false;
    stage.every(2200, () => wake((on = !on)));
  }
  return () => stage.dispose();
};

export default mount;
