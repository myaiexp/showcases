// Lens Distortion: how many lens strips there are
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadPicture } from '../../shared/images.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { lensDistortionFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../lens-distortion/kit.ts';

// One pane per value of `count`; every other parameter comes from the 'Default' preset.
const VALUES = [2, 8, 30];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  const image = await loadPicture('poster');
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const bases = VALUES.map((count) => ({ ...PRESETS[0]!.params, count }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, lensDistortionFragmentShader, uniformsOf(p, image), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'count'), (p) => uniformsOf(p, image));
  return () => stage.dispose();
};

export default mount;
