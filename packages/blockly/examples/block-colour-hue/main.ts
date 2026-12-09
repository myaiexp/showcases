// Block.setColour with a hue from 0 to 360
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Slide the hue." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  Blockly.serialization.workspaces.load(program, workspace);
  const paint = (hue: number) => {
    workspace.getAllBlocks(false).forEach((b) => b.setColour(hue));
    stage.say(`setColour(${Math.round(hue)})`);
  };
  stage.slider('Hue', { min: 0, max: 360, step: 1, value: 160, onInput: paint });
  paint(160);
  stage.frame((t) => paint((t / 40) % 360));

  return stage.dispose;
}
