// preconditionFn checks scope.focusedNode to pick the component
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click a block, then the workspace background." });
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
  const uid = Math.random().toString(36).slice(2, 7);
  const id = `apscope_${uid}`;
  registry.register({
    id,
    weight: 100,
    displayText: (scope) => (scope.focusedNode instanceof Blockly.BlockSvg ? 'Explain this block' : 'Explain the workspace'),
    preconditionFn: (scope) => {
      const node = scope.focusedNode;
      if (node instanceof Blockly.BlockSvg && node.workspace === workspace) return node.type === 'controls_if' ? 'enabled' : 'disabled';
      return node === workspace ? 'enabled' : 'hidden';
    },
    callback: (scope) => stage.log(scope.focusedNode instanceof Blockly.BlockSvg ? 'a block' : 'the workspace'),
  });
  stage.onDispose(() => registry.unregister(id));
  show();
  stage.demo(1400, (i) => { const b = blocks()[i % blocks().length]!; Blockly.common.setSelected(b); i % 4 === 3 ? show(workspace) : show(b); });

  return stage.dispose;
}
