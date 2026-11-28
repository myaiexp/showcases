// Halftone CMYK: dots, ink blobs or sharp dots
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { loadPicture } from '../../shared/images.ts';
import { loadNoise } from '../../shared/noise.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { halftoneCmykFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../halftone-cmyk/kit.ts';

// One pane per value of `type`; every other parameter comes from the 'Default' preset.
const VALUES = ['dots', 'ink', 'sharp'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  await loadNoise();
  const image = await loadPicture('stillLife');
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }
  const bases = VALUES.map((type) => ({ ...PRESETS[0]!.params, type }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, halftoneCmykFragmentShader, uniformsOf(p, image), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'type'), (p) => uniformsOf(p, image));
  return () => stage.dispose();
};

export default mount;
