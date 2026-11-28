// Liquid Metal with every preset its React wrapper ships
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadBlank, processedLogo } from '../../shared/noise.ts';
import { presetControls } from '../../shared/compare.ts';
import { heading, select } from '../../shared/panel.ts';
import { liquidMetalFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from './kit.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const blank = await loadBlank();
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const first = PRESETS[0]!.params;
  // No image: the preset's built-in `shape` is drawn (u_isImage false). A logo goes through toProcessed… first.
  const art = { image: blank, isImage: false };
  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount, mipmaps)
  const shader = stage.own(
    new ShaderMount(stage.box, liquidMetalFragmentShader, uniformsOf(first, blank, false), undefined, first.speed, first.frame, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS),
  );
  // A preset is one setUniforms() call plus setSpeed(); the panel edits every documented parameter live.
  presetControls(stage, shader, PRESETS, SPECS, (p) => uniformsOf(p, art.image, art.isImage));
  heading(stage.panel, 'Logo instead of the shape');
  select(stage.panel, 'logo', ['none', 'star', 'ring', 'drop', 'bolt', 'heart', 'letter'], 'none', async (name) => {
    art.image = name === 'none' ? blank : await processedLogo(stage, 'liquid-metal', name);
    art.isImage = name !== 'none';
    if (!stage.signal.aborted) shader.setUniforms({ u_image: art.image, u_isImage: art.isImage });
  });
  return () => stage.dispose();
};

export default mount;
