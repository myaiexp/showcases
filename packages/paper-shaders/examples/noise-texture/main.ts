// getShaderNoiseTexture(): the bundled noise image, beside a shader using it
import { ShaderMount, getShaderColorFromString, getShaderNoiseTexture, warpFragmentShader, WarpPatterns, type WarpUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';
import { note } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: ['getShaderNoiseTexture()', 'warp, sampling it'] });
  // It returns a new <img> whose src is a 128×128 PNG data: URL; the image must finish
  // loading before ShaderMount can upload it, so load that URL and wait.
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  noise.className = 'tile';
  stage.panes[0]!.box.append(noise);

  const colors = ['#0f0f0f', '#e8e3d9', '#0f0f0f', '#ff4d00'];
  const uniforms = {
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_proportion: 0.4,
    u_softness: 0.6,
    u_distortion: 0.3,
    u_swirl: 0.6,
    u_swirlIterations: 8,
    u_shapeScale: 0.2,
    u_shape: WarpPatterns.stripes,
    u_noiseTexture: noise,
    ...patternSizing(),
  } satisfies WarpUniforms;
  stage.own(new ShaderMount(stage.panes[1]!.box, warpFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount));
  note(stage.panel, 'Shaders that declare u_noiseTexture: god rays, grain gradient, voronoi, metaballs, paper texture, dot orbit, halftone CMYK, smoke ring, pulsing border and warp. The React components pass getShaderNoiseTexture() for them; in vanilla code you pass it yourself.');
  return () => stage.dispose();
};

export default mount;
