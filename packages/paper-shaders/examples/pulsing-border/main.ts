// Pulsing Border with every preset its React wrapper ships
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadNoise } from '../../shared/noise.ts';
import { presetControls } from '../../shared/compare.ts';
import { pulsingBorderFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from './kit.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await loadNoise();
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const first = PRESETS[0]!.params;
  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount, mipmaps)
  const shader = stage.own(
    new ShaderMount(stage.box, pulsingBorderFragmentShader, uniformsOf(first), undefined, first.speed, first.frame, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS),
  );
  // A preset is one setUniforms() call plus setSpeed(); the panel edits every documented parameter live.
  presetControls(stage, shader, PRESETS, SPECS, (p) => uniformsOf(p));
  return () => stage.dispose();
};

export default mount;
