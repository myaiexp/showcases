// setSpeed(): faster, slower, stopped and backwards on one mount
import { ShaderMount, getShaderColorFromString, swirlFragmentShader, type SwirlUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { buttons, slider } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const readout = h('div', { class: 'readout' });
  stage.box.append(readout);

  const colors = ['#ffd1d1', '#ff8a8a', '#660000'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#330000'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_bandCount: 4,
    u_twist: 0.1,
    u_center: 0.2,
    u_proportion: 0.5,
    u_softness: 0,
    u_noise: 0.2,
    u_noiseFrequency: 0.4,
    ...objectSizing(),
  } satisfies SwirlUniforms;
  const swirl = stage.own(new ShaderMount(stage.box, swirlFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount));

  const setSpeed = (v: number): void => {
    // speed 0 cancels the requestAnimationFrame loop; anything else restarts it.
    swirl.setSpeed(v);
    readout.textContent = `speed ${v.toFixed(2)}${v === 0 ? ' · loop stopped' : v < 0 ? ' · reversed' : ''}`;
    row.set(v);
  };
  const row = slider(stage.panel, 'speed', { min: -3, max: 3, value: 1 }, setSpeed);
  buttons(stage.panel, [['−1', () => setSpeed(-1)], ['0', () => setSpeed(0)], ['0.25', () => setSpeed(0.25)], ['1', () => setSpeed(1)], ['3', () => setSpeed(3)]]);
  setSpeed(1);
  // A card runs a programme: normal, fast, stop, reverse.
  if (stage.preview) {
    const steps = [1, 3, 0, -1.5];
    let i = 0;
    stage.every(1800, () => setSpeed(steps[(i = (i + 1) % steps.length)]!));
  }
  return () => stage.dispose();
};

export default mount;
