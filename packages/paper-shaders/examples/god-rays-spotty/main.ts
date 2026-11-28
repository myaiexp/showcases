// God Rays: how long the rays reach
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadNoise } from '../../shared/noise.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { godRaysFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../god-rays/kit.ts';

// One pane per value of `spotty`; every other parameter comes from the 'Default' preset.
const VALUES = [0.05, 0.4, 0.9];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  await loadNoise();
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const bases = VALUES.map((spotty) => ({ ...PRESETS[0]!.params, spotty }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, godRaysFragmentShader, uniformsOf(p), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'spotty'), (p) => uniformsOf(p));
  return () => stage.dispose();
};

export default mount;
