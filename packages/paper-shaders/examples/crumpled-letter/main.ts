// A note on paper the shader crumples, folds and stains, with no image
import { ShaderMount, emptyPixel, getShaderColorFromString, getShaderNoiseTexture, paperTextureFragmentShader, type PaperTextureUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import { buttons, slider } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  // Without a picture the shader is a paper texture on its own: u_isImage false, and u_image
  // still needs a loaded image, so it gets the package's one-pixel emptyPixel.
  const [blank, noise] = await Promise.all([loadImage(emptyPixel), loadImage(getShaderNoiseTexture()!.src)]);
  if (ctx.signal.aborted) return () => stage.dispose();
  stage.box.append(h('div', { class: 'note' }, 'Dear M,', h('br'), 'the lake froze last night.', h('br'), 'Come skate. — K'));

  const uniforms = {
    u_image: blank,
    u_isImage: false,
    u_noiseTexture: noise,
    u_colorBack: getShaderColorFromString('#2b2a26'),
    u_colorPaper: getShaderColorFromString('#f4efe1'),
    u_colorShadow: getShaderColorFromString('#b9b2a0'),
    u_blending: 1,
    u_distortion: 0.75,
    u_clip: false,
    u_angle: 300,
    u_seed: 4,
    u_roughness: 0.4,
    u_roughnessSize: 0.5,
    u_roughnessRows: 0,
    u_fiber: 0.4,
    u_fiberSize: 0.5,
    u_folds: 0.6,
    u_foldSizeX: 1,
    u_foldSizeY: 1,
    u_foldOffsetX: 0,
    u_foldOffsetY: 0,
    u_wrinkles: 1,
    u_wrinkleSize: 0.65,
    u_crumples: 0.4,
    u_crumpleCount: 6,
    u_drops: 0.3,
    ...objectSizing({ fit: 'cover' }),
  } satisfies PaperTextureUniforms;
  const paper = stage.own(
    new ShaderMount(stage.box, paperTextureFragmentShader, uniforms, undefined, 0, 0, stage.minPixelRatio, stage.maxPixelCount, ['u_image']),
  );

  // seed picks another sheet: a new pattern of folds, crumples and drops.
  let seed = 4;
  const reroll = (): void => paper.setUniforms({ u_seed: (seed = (seed + 1) % 100) });
  buttons(stage.panel, [['Another sheet (seed)', reroll]]);
  slider(stage.panel, 'crumples', { min: 0, max: 1, value: 0.4 }, (v) => paper.setUniforms({ u_crumples: v }));
  slider(stage.panel, 'folds', { min: 0, max: 1, value: 0.6 }, (v) => paper.setUniforms({ u_folds: v }));
  slider(stage.panel, 'drops', { min: 0, max: 1, value: 0.3 }, (v) => paper.setUniforms({ u_drops: v }));
  if (stage.preview) stage.every(1800, reroll);
  return () => stage.dispose();
};

export default mount;
