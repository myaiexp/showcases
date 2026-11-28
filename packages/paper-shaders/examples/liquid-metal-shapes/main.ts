// Liquid Metal: the built-in shapes, no image
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadBlank } from '../../shared/noise.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { liquidMetalFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../liquid-metal/kit.ts';

// One pane per value of `shape`; every other parameter comes from the 'Default' preset.
const VALUES = ['circle', 'daisy', 'metaballs'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  const blank = await loadBlank();
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const bases = VALUES.map((shape) => ({ ...PRESETS[0]!.params, shape }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, liquidMetalFragmentShader, uniformsOf(p, blank, false), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'shape'), (p) => uniformsOf(p, blank, false));
  return () => stage.dispose();
};

export default mount;
