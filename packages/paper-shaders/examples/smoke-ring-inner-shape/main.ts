// Smoke Ring: how the ring fills inside
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadNoise } from '../../shared/noise.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { smokeRingFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../smoke-ring/kit.ts';

// One pane per value of `innerShape`; every other parameter comes from the 'Default' preset.
const VALUES = [0, 1, 4];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  await loadNoise();
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const bases = VALUES.map((innerShape) => ({ ...PRESETS[0]!.params, innerShape }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, smokeRingFragmentShader, uniformsOf(p), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'innerShape'), (p) => uniformsOf(p));
  return () => stage.dispose();
};

export default mount;
