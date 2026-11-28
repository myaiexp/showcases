// Gem Smoke: a logo filled with smoke
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { processedLogo } from '../../shared/noise.ts';
import { heading, select } from '../../shared/panel.ts';
import { gemSmokeFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../gem-smoke/kit.ts';

const LOGOS = ['star', 'heart', 'bolt'] as const;
const ALL = ['star', 'ring', 'drop', 'bolt', 'heart', 'letter'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: LOGOS });
  // Process each logo once; toProcessed…() is CPU work, so a card never repeats it.
  const images = await Promise.all(LOGOS.map((name) => processedLogo(stage, 'gem-smoke', name)));
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const params = PRESETS[2]!.params;
  const shaders = images.map((image, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, gemSmokeFragmentShader, uniformsOf(params, image), undefined, params.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  heading(stage.panel, 'Logo per pane');
  shaders.forEach((shader, i) =>
    select(stage.panel, `pane ${i + 1}`, ALL, LOGOS[i]!, async (name) => {
      const image = await processedLogo(stage, 'gem-smoke', name);
      if (stage.signal.aborted) return;
      shader.setUniforms({ u_image: image });
      stage.panes[i]!.caption!.textContent = name;
    }),
  );
  return () => stage.dispose();
};

export default mount;
