// Color Panels: angle1 skews all the panels
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { colorPanelsFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../color-panels/kit.ts';

// One pane per value of `angle1`; every other parameter comes from the 'Default' preset.
const VALUES = [-1, 0, 1];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  const bases = VALUES.map((angle1) => ({ ...PRESETS[0]!.params, angle1 }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, colorPanelsFragmentShader, uniformsOf(p), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'angle1'), (p) => uniformsOf(p));
  return () => stage.dispose();
};

export default mount;
