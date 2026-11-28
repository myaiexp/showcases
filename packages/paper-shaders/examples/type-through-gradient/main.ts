// Big type that a grain gradient shows through
import {
  ShaderMount,
  GrainGradientShapes,
  getShaderColorFromString,
  getShaderNoiseTexture,
  grainGradientFragmentShader,
  type GrainGradientUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import { note } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  // The grain shapes read a noise texture; it ships as a data: URL but must be loaded first.
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();

  // A black layer with white letters, multiplied over the canvas: black stays black, white
  // lets the shader through, so the gradient lives only inside the glyphs.
  const words = h('div', { class: 'words', spellcheck: 'false' }, stage.preview ? 'GRAIN' : 'PAPER\nSHADERS');
  if (!stage.preview) words.contentEditable = 'plaintext-only';
  stage.box.append(words);
  note(stage.panel, 'The letters are a contenteditable div: click them and type. The shader never knows; it only fills its element.');

  const colors = ['#ff3d00', '#ffb300', '#ff00aa', '#6a00ff'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#120016'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_softness: 0.7,
    u_intensity: 0.45,
    u_noise: 0.35,
    u_shape: GrainGradientShapes.wave,
    u_noiseTexture: noise,
    ...patternSizing({ scale: 0.8 }),
  } satisfies GrainGradientUniforms;
  stage.own(new ShaderMount(stage.box, grainGradientFragmentShader, uniforms, undefined, 0.8, 0, stage.minPixelRatio, stage.maxPixelCount));

  return () => stage.dispose();
};

export default mount;
