// BlockSvg.customContextMenu edits the items for one block
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click the first block (the variable set)." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, comments: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const panel = stage.code('Menu for the selected block', 250);
  const registry = Blockly.ContextMenuRegistry.registry;
  const blocks = () => workspace.getAllBlocks(true).filter((b) => !b.isShadow() && b.type !== 'variables_get');
  const show = (node: Blockly.BlockSvg | Blockly.WorkspaceSvg = blocks()[0]!) => {
    panel.textContent = menuText(node);
  };
  workspace.addChangeListener((e) => {
    if (e.type === Blockly.Events.SELECTED) { const s = workspace.getBlockById((e as Blockly.Events.Selected).newElementId ?? ''); if (s) show(s); }
  });
  // Cards cannot right-click, so they walk the blocks and print the menu each would offer.
  const tour = () => stage.demo(1400, (i) => { const b = blocks()[i % blocks().length]!; Blockly.common.setSelected(b); show(b); });
  const first = blocks()[0]!;
  first.customContextMenu = (items) => {
    items.push({ text: 'Set to 30 degrees', enabled: true, callback: () => first.getInput('VALUE')?.connection?.targetBlock()?.setFieldValue('30', 'NUM') });
    const at = items.findIndex((i) => 'text' in i && i.text === Blockly.Msg['ADD_COMMENT']);
    if (at >= 0) items.splice(at, 1);
  };
  panel.textContent = 'First block menu ends with:\n  Set to 30 degrees';
  show(first);
  tour();
  stage.demo(1400, (i) => first.getInput('VALUE')?.connection?.targetBlock()?.setFieldValue(String(26 + (i % 2) * 4), 'NUM'));

  return stage.dispose;
}
