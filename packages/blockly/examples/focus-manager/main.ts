// getFocusManager reads and moves Blockly focus
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Use the buttons, then click around." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const box = stage.code('Focus state', 280);
  const fm = Blockly.getFocusManager();
  const name = (n: Blockly.IFocusableNode | null) => (n instanceof Blockly.BlockSvg ? `block ${n.type}` : n ? n.constructor.name : 'none');
  const report = () => { box.textContent = `focused: ${name(fm.getFocusedNode())}\ntree: ${fm.getFocusedTree()?.constructor.name ?? 'none'}\nprevious: ${name(fm.getPreviouslyFocusedNode())}`; };
  workspace.addChangeListener(report);
  stage.demo(500, report);
  const blocks = () => workspace.getAllBlocks(true).filter((b) => !b.isShadow() && b.type !== 'variables_get');
  stage.button('Focus workspace', { onClick: () => fm.focusTree(workspace) });
  stage.button('Focus toolbox', { onClick: () => fm.focusTree(workspace.getToolbox() as unknown as Blockly.IFocusableTree) });
  stage.button('Focus first block', { onClick: () => fm.focusNode(blocks()[0]!) });
  stage.demo(1300, (i) => (i % 3 === 0 ? fm.focusTree(workspace) : fm.focusNode(blocks()[i % blocks().length]!)));

  return stage.dispose;
}
