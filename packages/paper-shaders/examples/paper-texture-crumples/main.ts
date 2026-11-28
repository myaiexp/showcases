// Paper Texture: a crumpled sheet
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadBlank, loadNoise } from '../../shared/noise.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { paperTextureFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../paper-texture/kit.ts';

// One pane per value of `crumples`; every other parameter comes from the 'Default' preset.
const VALUES = [0, 0.5, 1];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  await loadNoise();
  const blank = await loadBlank();
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const bases = VALUES.map((crumples) => ({ ...PRESETS[0]!.params, folds: 0, wrinkles: 0, drops: 0, crumples }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, paperTextureFragmentShader, uniformsOf(p, blank, false), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'crumples'), (p) => uniformsOf(p, blank, false));
  return () => stage.dispose();
};

export default mount;
