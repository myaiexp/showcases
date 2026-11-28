// The loop pauses while the element is scrolled out of view
import { ShaderMount, getShaderColorFromString, spiralFragmentShader, type SpiralUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panel: false, hint: 'Scroll the page inside the box: the clock stops while the shader is hidden.' });
  const target = h('div', { class: 'target' });
  const scroller = h('div', { class: 'scroller' }, h('div', { class: 'spacer' }, '↓ scroll'), target, h('div', { class: 'spacer' }, '↑ scroll'));
  const clock = h('div', { class: 'clock' });
  stage.box.append(scroller, clock);

  const uniforms = {
    u_colorBack: getShaderColorFromString('#001429'),
    u_colorFront: getShaderColorFromString('#79d1ff'),
    u_density: 1,
    u_distortion: 0,
    u_strokeWidth: 0.5,
    u_strokeTaper: 0,
    u_strokeCap: 0,
    u_noise: 0,
    u_noiseFrequency: 0,
    u_softness: 0,
    ...patternSizing({ scale: 1 }),
  } satisfies SpiralUniforms;
  const spiral = stage.own(new ShaderMount(target, spiralFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount));

  // ShaderMount watches its element with an IntersectionObserver (and the tab with
  // visibilitychange) and drops to speed 0 while it can't be seen, so shader time stands still.
  stage.loop(() => {
    clock.textContent = `shader time ${(spiral.getCurrentFrame() / 1000).toFixed(1)} s`;
  });
  // A card scrolls itself in and out of view.
  if (stage.preview) stage.loop((t) => (scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) * (0.5 + 0.5 * Math.sin(t * 0.7))));
  return () => stage.dispose();
};

export default mount;
