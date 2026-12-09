// colour.setHsvSaturation and setHsvValue shape hue colours
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Change saturation and value, then see the repaint." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  Blockly.serialization.workspaces.load(program, workspace);
  let sat = 0.45;
  let val = 0.65;
  // These two settings are page-wide, so they apply only while this one paint runs.
  const paint = () => {
    try {
      Blockly.utils.colour.setHsvSaturation(sat);
      Blockly.utils.colour.setHsvValue(val);
      workspace.getAllBlocks(false).forEach((b) => b.setColour(210));
    } finally {
      Blockly.utils.colour.setHsvSaturation(0.45);
      Blockly.utils.colour.setHsvValue(0.65);
    }
    stage.say(`saturation ${sat.toFixed(2)}, value ${val.toFixed(2)}`);
  };
  stage.slider('Saturation', { min: 0, max: 0.95, step: 0.05, value: sat, onInput: (v) => { sat = v; paint(); } });
  stage.slider('Value', { min: 0.2, max: 0.95, step: 0.05, value: val, onInput: (v) => { val = v; paint(); } });
  paint();
  stage.demo(900, (i) => { sat = 0.2 + ((i * 0.15) % 0.7); val = 0.9 - ((i * 0.1) % 0.5); paint(); });

  return stage.dispose;
}
