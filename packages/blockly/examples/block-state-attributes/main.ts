// Common block attributes saved as JSON: collapsed, disabled, data
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "The right panel is the saved block." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  const state = {
    type: 'controls_repeat_ext', x: 30, y: 30, collapsed: true, deletable: false, movable: true, editable: true,
    data: 'zone-4', inline: true,
    inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } }, DO: { block: print('Checking sensor') } },
  };
  Blockly.serialization.blocks.append(state, workspace);
  const json = stage.code('Saved JSON', 300);
  const block = workspace.getTopBlocks(true)[0]!;
  const show = () => { json.textContent = JSON.stringify(Blockly.serialization.blocks.save(block), null, 1); };
  show();
  workspace.addChangeListener((e) => { if (!e.isUiEvent) show(); });
  stage.demo(1600, (i) => { block.setCollapsed(i % 2 === 0); if (i % 4 === 3) block.setDisabledReason(!block.hasDisabledReason('apdemo'), 'apdemo'); });

  return stage.dispose;
}
