// workspace.cleanUp keeps all stacks in one column
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag a stack somewhere; with reflow on it snaps into the column." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  let on = true;
  workspace.addChangeListener((e) => { if (on && e.type === Blockly.Events.BLOCK_MOVE && !workspace.isDragging()) workspace.cleanUp(); });
  stage.toggle('Reflow into a column', { checked: true, onChange: (v) => { on = v; } });
  stage.demo(1500, (i) => workspace.getTopBlocks(true)[i % 2]?.moveBy(120, 40 + (i % 3) * 20));

  return stage.dispose;
}
