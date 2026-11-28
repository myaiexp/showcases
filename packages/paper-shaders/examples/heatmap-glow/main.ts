// Heatmap: heat spilling outside the logo
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { processedLogo } from '../../shared/noise.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { heatmapFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../heatmap/kit.ts';

// One pane per value of `outerGlow`; every other parameter comes from the 'Default' preset.
const VALUES = [0, 0.5, 1];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  const image = await processedLogo(stage, 'heatmap', 'star');
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const bases = VALUES.map((outerGlow) => ({ ...PRESETS[0]!.params, outerGlow }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, heatmapFragmentShader, uniformsOf(p, image), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'outerGlow'), (p) => uniformsOf(p, image));
  return () => stage.dispose();
};

export default mount;
