// A poster in CMYK halftone, zooming in on the four ink screens
import {
  ShaderMount,
  HalftoneCmykTypes,
  getShaderColorFromString,
  getShaderNoiseTexture,
  halftoneCmykFragmentShader,
  type HalftoneCmykType,
  type HalftoneCmykUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage, loadPicture } from '../../shared/images.ts';
import { select, slider } from '../../shared/panel.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  const [image, noise] = await Promise.all([loadPicture('poster'), loadImage(getShaderNoiseTexture()!.src)]);
  if (ctx.signal.aborted) return () => stage.dispose();

  // The default preset's inks and paper, with a little flood (ink spread) on cyan and gain on yellow.
  const uniforms = {
    u_image: image,
    u_noiseTexture: noise,
    u_colorBack: getShaderColorFromString('#fbfaf5'),
    u_colorC: getShaderColorFromString('#00b4ff'),
    u_colorM: getShaderColorFromString('#fc519f'),
    u_colorY: getShaderColorFromString('#ffd800'),
    u_colorK: getShaderColorFromString('#231f20'),
    u_size: 0.2,
    u_contrast: 1,
    u_softness: 1,
    u_grainSize: 0.5,
    u_grainMixer: 0,
    u_grainOverlay: 0.15,
    u_gridNoise: 0.2,
    u_floodC: 0.15,
    u_floodM: 0,
    u_floodY: 0,
    u_floodK: 0,
    u_gainC: 0.3,
    u_gainM: 0,
    u_gainY: 0.2,
    u_gainK: 0,
    u_type: HalftoneCmykTypes.ink,
    ...objectSizing({ fit: 'cover' }),
  } satisfies HalftoneCmykUniforms;
  // Speed 0: a static filter renders once, then again on every setUniforms().
  const print = stage.own(
    new ShaderMount(stage.box, halftoneCmykFragmentShader, uniforms, undefined, 0, 0, stage.minPixelRatio, stage.maxPixelCount),
  );

  // Zooming in (scale up) shows the four rotated screens of dots that make the colours.
  slider(stage.panel, 'scale (zoom)', { min: 1, max: 6, value: 1 }, (v) => print.setUniforms({ u_scale: v }));
  slider(stage.panel, 'size', { min: 0.05, max: 1, value: 0.2 }, (v) => print.setUniforms({ u_size: v }));
  slider(stage.panel, 'grainOverlay', { min: 0, max: 1, value: 0.15 }, (v) => print.setUniforms({ u_grainOverlay: v }));
  select(stage.panel, 'type', Object.keys(HalftoneCmykTypes) as HalftoneCmykType[], 'ink', (t) =>
    print.setUniforms({ u_type: HalftoneCmykTypes[t] }),
  );
  if (stage.preview) stage.loop((t) => print.setUniforms({ u_scale: 1 + 2.5 * (0.5 - 0.5 * Math.cos(t * 0.6)) }));
  return () => stage.dispose();
};

export default mount;
