// getShaderColorFromString: hex, rgb() and hsl() strings to 0–1 RGBA vec4s
import { ShaderMount, getShaderColorFromString, simplexNoiseFragmentShader, type SimplexNoiseUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import './style.css';

// What the parser accepts, and two strings it doesn't (it returns grey for those).
const INPUTS = ['#f60', '#ff6600', '#ff660080', 'rgb(0, 160, 255)', 'rgba(0, 160, 255, 0.5)', 'hsl(280, 90%, 60%)', 'hsla(140, 80%, 45%, 1)', 'rgb(0 160 255)', 'tomato'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const rows = INPUTS.map((input) => {
    const rgba = getShaderColorFromString(input); // [r, g, b, a], each 0…1
    const css = `rgb(${rgba.slice(0, 3).map((c) => Math.round(c * 255)).join(' ')} / ${rgba[3]})`;
    return h('div', { class: 'row' }, h('i', { style: `background:${css}` }), h('code', {}, input), h('span', {}, `→ [${rgba.map((c) => +c.toFixed(2)).join(', ')}]`));
  });
  (stage.panel ?? stage.box).append(h('div', { class: 'table' }, ...rows));

  // The parsed colours feed the shader's vec4 array uniform as they are.
  const colors = INPUTS.slice(0, 7).map(getShaderColorFromString);
  const uniforms = {
    u_colors: colors,
    u_colorsCount: colors.length,
    u_stepsPerColor: 1,
    u_softness: 0.3,
    ...patternSizing({ scale: 0.5 }),
  } satisfies SimplexNoiseUniforms;
  stage.own(new ShaderMount(stage.box, simplexNoiseFragmentShader, uniforms, undefined, 0.6, 0, stage.minPixelRatio, stage.maxPixelCount));
  // A card shows one conversion at a time over the noise.
  if (stage.preview) {
    let i = 0;
    rows.forEach((r, j) => (r.hidden = j !== 0));
    stage.every(1500, () => {
      i = (i + 1) % rows.length;
      rows.forEach((r, j) => (r.hidden = j !== i));
    });
  }
  return () => stage.dispose();
};

export default mount;
