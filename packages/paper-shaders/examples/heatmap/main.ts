// Heatmap with every preset its React wrapper ships
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { processedLogo } from '../../shared/noise.ts';
import { presetControls } from '../../shared/compare.ts';
import { heading, select } from '../../shared/panel.ts';
import { heatmapFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from './kit.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const star = await processedLogo(stage, 'heatmap', 'star');
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const first = PRESETS[0]!.params;
  const art = { image: star };
  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount, mipmaps)
  const shader = stage.own(
    new ShaderMount(stage.box, heatmapFragmentShader, uniformsOf(first, star), undefined, first.speed, first.frame, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS),
  );
  // A preset is one setUniforms() call plus setSpeed(); the panel edits every documented parameter live.
  presetControls(stage, shader, PRESETS, SPECS, (p) => uniformsOf(p, art.image));
  heading(stage.panel, 'Logo');
  select(stage.panel, 'logo', ['star', 'ring', 'drop', 'bolt', 'heart', 'letter'], 'star', async (name) => {
    art.image = await processedLogo(stage, 'heatmap', name);
    if (!stage.signal.aborted) shader.setUniforms({ u_image: art.image });
  });
  return () => stage.dispose();
};

export default mount;
