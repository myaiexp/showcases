// displayText as a function of the clicked block
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Select different blocks." });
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
  const uid = Math.random().toString(36).slice(2, 7);
  const id = `aptext_${uid}`;
  registry.register({
    id,
    weight: 100,
    displayText: (scope) => (scope.focusedNode instanceof Blockly.BlockSvg ? `Count children of ${scope.focusedNode.type} (${scope.focusedNode.getDescendants(false).length - 1})` : ''),
    preconditionFn: (scope) => (scope.focusedNode instanceof Blockly.BlockSvg && scope.focusedNode.workspace === workspace ? 'enabled' : 'hidden'),
    callback: (scope) => { if (scope.focusedNode instanceof Blockly.BlockSvg) stage.log(`${scope.focusedNode.getDescendants(false).length - 1} descendants`); },
  });
  stage.onDispose(() => registry.unregister(id));
  show();
  tour();

  return stage.dispose;
}
