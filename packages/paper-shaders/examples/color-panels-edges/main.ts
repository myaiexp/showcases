// Color Panels: a colour highlight on panel edges
import { ShaderMount } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { compare } from '../../shared/compare.ts';
import { specOf } from '../../shared/specs.ts';
import { colorPanelsFragmentShader, MIPMAPS, PRESETS, SPECS, uniformsOf } from '../color-panels/kit.ts';

// One pane per value of `edges`; every other parameter comes from the 'Glass' preset.
const VALUES = [false, true];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { panes: VALUES.map(String) });
  const bases = VALUES.map((edges) => ({ ...PRESETS[1]!.params, edges }));
  const shaders = bases.map((p, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, colorPanelsFragmentShader, uniformsOf(p), undefined, p.speed, 0, stage.minPixelRatio, stage.maxPixelCount, MIPMAPS)),
  );
  // Each pane's value is a slider (or select); a card sweeps the values so even a still shader moves.
  compare(stage, shaders, bases, specOf(SPECS, 'edges'), (p) => uniformsOf(p));
  return () => stage.dispose();
};

export default mount;
