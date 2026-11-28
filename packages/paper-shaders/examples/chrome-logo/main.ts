// A logo processed into liquid metal, beside its wordmark
import {
  ShaderMount,
  LiquidMetalShapes,
  getShaderColorFromString,
  liquidMetalFragmentShader,
  toProcessedLiquidMetal,
  type LiquidMetalUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage, logoUrl } from '../../shared/images.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320, panel: false });
  const mark = h('div', { class: 'mark' });
  stage.box.append(h('div', { class: 'brand' }, mark, h('span', { class: 'word' }, 'paper')));

  // toProcessedLiquidMetal() turns any logo with a transparent background into the map the
  // shader reads (edges and an inside gradient), returned as a PNG blob.
  const { pngBlob } = await toProcessedLiquidMetal(logoUrl('letter'));
  const url = URL.createObjectURL(pngBlob);
  stage.onDispose(() => URL.revokeObjectURL(url));
  const image = await loadImage(url);
  if (ctx.signal.aborted) return () => stage.dispose();

  const uniforms = {
    u_colorBack: getShaderColorFromString('#00000000'),
    u_colorTint: getShaderColorFromString('#ffffff'),
    u_image: image,
    u_isImage: true,
    u_shape: LiquidMetalShapes.diamond,
    u_repetition: 2,
    u_softness: 0.1,
    u_shiftRed: 0.3,
    u_shiftBlue: 0.3,
    u_distortion: 0.07,
    u_contour: 0.4,
    u_angle: 70,
    ...objectSizing({ scale: 0.9 }),
  } satisfies LiquidMetalUniforms;
  // The React component mounts this shader with mipmaps for u_image (the 9th argument).
  stage.own(
    new ShaderMount(mark, liquidMetalFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount, ['u_image']),
  );
  return () => stage.dispose();
};

export default mount;
