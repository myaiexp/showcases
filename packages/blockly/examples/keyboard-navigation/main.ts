// Arrow keys move the cursor through blocks, fields and the toolbox
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click the workspace, then press the arrow keys, T, Enter and M." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const box = stage.code('Focused node', 260);
  const report = () => {
    const node = Blockly.getFocusManager().getFocusedNode();
    box.textContent = node ? (node instanceof Blockly.BlockSvg ? `block: ${node.type}` : node.constructor.name) : '(nothing)';
  };
  stage.demo(400, report);
  const blocks = () => workspace.getAllBlocks(true).filter((b) => !b.isShadow() && b.type !== 'variables_get');
  stage.demo(1100, (i) => { const b = blocks()[i % blocks().length]; if (b) Blockly.getFocusManager().focusNode(b); });

  return stage.dispose;
}
