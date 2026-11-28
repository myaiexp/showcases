// Paper Texture with every preset its React wrapper ships
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadBlank, loadNoise } from '../../shared/noise.ts';
import { pictureSwitch, presetControls } from '../../shared/compare.ts';
import { paperTextureFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from './kit.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await loadNoise();
  const blank = await loadBlank();
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const first = PRESETS[0]!.params;
  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount, mipmaps)
  const shader = stage.own(
    new ShaderMount(stage.box, paperTextureFragmentShader, uniformsOf(first, blank, false), undefined, first.speed, first.frame, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS),
  );
  // A preset is one setUniforms() call plus setSpeed(); the panel edits every documented parameter live.
  presetControls(stage, shader, PRESETS, SPECS, (p) => uniformsOf(p, blank, false));
  // 'none' turns u_isImage off, as the React wrapper does without an image: just paper.
  pictureSwitch(stage, shader, ['none', 'landscape', 'poster', 'stillLife'], { hasFlag: true });
  return () => stage.dispose();
};

export default mount;
