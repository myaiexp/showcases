// God rays rising behind a title: the light source sits below the text and drifts
import { ShaderMount, getShaderColorFromString, getShaderNoiseTexture, godRaysFragmentShader, type GodRaysUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, panel: false });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  stage.box.append(h('div', { class: 'title' }, h('h1', {}, 'First light'), h('p', {}, 'Chapter one')));

  const colors = ['#ffb45e99', '#ff6a3dcc', '#fff3c4', '#ffd36e'];
  const uniforms = {
    u_colorBack: getShaderColorFromString('#0d0614'),
    u_colorBloom: getShaderColorFromString('#ff7a2f'),
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_density: 0.35,
    u_spotty: 0.25,
    u_midIntensity: 0.5,
    u_midSize: 0.25,
    u_intensity: 0.8,
    u_bloom: 0.5,
    u_noiseTexture: noise,
    // The rays radiate from the graphic's centre; offsetY pushes it below the box like the default preset.
    ...objectSizing({ offsetY: -0.7, fit: 'cover' }),
  } satisfies GodRaysUniforms;
  const rays = stage.own(new ShaderMount(stage.box, godRaysFragmentShader, uniforms, undefined, 0.6, 0, stage.minPixelRatio, stage.maxPixelCount));

  // The sun climbs and settles: offsetY is a sizing uniform, so it moves with setUniforms().
  stage.loop((t) => rays.setUniforms({ u_offsetY: -0.95 + 0.3 * (0.5 - 0.5 * Math.cos(t * 0.5)) }));
  return () => stage.dispose();
};

export default mount;
