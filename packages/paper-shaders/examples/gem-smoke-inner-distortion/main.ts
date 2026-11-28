// Gem Smoke: how hard the shape bends the smoke
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadBlank } from '../../shared/noise.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { gemSmokeFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../gem-smoke/kit.ts';

// One pane per value of `innerDistortion`; every other parameter comes from the 'Fluorescent' preset.
const VALUES = [0, 0.5, 1];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  const blank = await loadBlank();
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const bases = VALUES.map((innerDistortion) => ({ ...PRESETS[2]!.params, innerDistortion }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, gemSmokeFragmentShader, uniformsOf(p, blank, false), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'innerDistortion'), (p) => uniformsOf(p, blank, false));
  return () => stage.dispose();
};

export default mount;
