// The frame argument: one shader frozen at three different moments
import { ShaderMount, getShaderColorFromString, getShaderNoiseTexture, warpFragmentShader, WarpPatterns, type WarpUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { note } from '../../shared/panel.ts';
import { loadImage } from '../../shared/images.ts';

// Frames are milliseconds of shader time.
const FRAMES = [0, 4000, 12000];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: FRAMES.map((f) => `frame ${f}`) });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) return () => stage.dispose();
  const colors = ['#121212', '#9470ff', '#121212', '#8838ff'];
  const uniforms = {
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_proportion: 0.45,
    u_softness: 1,
    u_distortion: 0.25,
    u_swirl: 0.8,
    u_swirlIterations: 10,
    u_shapeScale: 0.1,
    u_shape: WarpPatterns.checks,
    u_noiseTexture: noise,
    ...patternSizing(),
  } satisfies WarpUniforms;

  // speed 0 with a frame: the same picture on every load, on every machine.
  const mounts = FRAMES.map((frame, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, warpFragmentShader, uniforms, undefined, 0, frame, stage.minPixelRatio, stage.maxPixelCount)),
  );
  note(stage.panel, 'With speed 0 the frame fully defines a static shader. A card nudges all three forward together with setFrame(), so they stay exactly 4 and 12 seconds apart.');
  if (stage.preview) stage.loop((t) => mounts.forEach((m, i) => m.setFrame(FRAMES[i]! + t * 400)));
  return () => stage.dispose();
};

export default mount;
