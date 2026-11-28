// Colours with alpha: a see-through dot orbit over page content
import { ShaderMount, dotOrbitFragmentShader, getShaderColorFromString, getShaderNoiseTexture, type DotOrbitUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import { slider } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  // Page content behind the shader element: the canvas is transparent where colorBack is.
  stage.box.before(h('div', { class: 'page' }, 'Text under the shader stays readable where the background alpha is 0.'));

  const colors = ['#ff3d71cc', '#ffaa00cc', '#00d68fcc', '#0095ffcc'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#00000000'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_size: 0.8,
    u_sizeRange: 0.5,
    u_spreading: 0.25,
    u_stepsPerColor: 4,
    u_noiseTexture: noise,
    ...patternSizing({ scale: 0.4 }),
  } satisfies DotOrbitUniforms;
  const dots = stage.own(new ShaderMount(stage.box, dotOrbitFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount));

  const setBackAlpha = (a: number): void => dots.setUniforms({ u_colorBack: [0.02, 0.02, 0.06, a] });
  slider(stage.panel, 'colorBack alpha', { min: 0, max: 1, value: 0 }, setBackAlpha);
  if (stage.preview) stage.loop((t) => setBackAlpha(0.5 - 0.5 * Math.cos(t * 0.8)));
  return () => stage.dispose();
};

export default mount;
