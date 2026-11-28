// Liquid Metal: a logo turned into liquid metal
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { processedLogo } from '../../shared/noise.ts';
import { heading, select } from '../../shared/panel.ts';
import { liquidMetalFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../liquid-metal/kit.ts';

const LOGOS = ['star', 'ring', 'heart'] as const;
const ALL = ['star', 'ring', 'drop', 'bolt', 'heart', 'letter'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: LOGOS });
  // Process each logo once; toProcessed…() is CPU work, so a card never repeats it.
  const images = await Promise.all(LOGOS.map((name) => processedLogo(stage, 'liquid-metal', name)));
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const params = PRESETS[0]!.params;
  const shaders = images.map((image, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, liquidMetalFragmentShader, uniformsOf(params, image), undefined, params.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  heading(stage.panel, 'Logo per pane');
  shaders.forEach((shader, i) =>
    select(stage.panel, `pane ${i + 1}`, ALL, LOGOS[i]!, async (name) => {
      const image = await processedLogo(stage, 'liquid-metal', name);
      if (stage.signal.aborted) return;
      shader.setUniforms({ u_image: image });
      stage.panes[i]!.caption!.textContent = name;
    }),
  );
  return () => stage.dispose();
};

export default mount;
