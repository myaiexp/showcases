// associatedKeyboardShortcut shows the key beside the item
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Select a block, press L, or right-click it." });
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
  const name = `aplogkey_${uid}`;
  const id = `apkeyitem_${uid}`;
  const onBlock = (node: Blockly.IFocusableNode | null | undefined) => node instanceof Blockly.BlockSvg && node.workspace === workspace;
  Blockly.ShortcutRegistry.registry.register({
    name,
    keyCodes: [Blockly.utils.KeyCodes.L],
    preconditionFn: (_ws, scope) => onBlock(scope.focusedNode),
    callback: (_ws, _e, _s, scope) => { stage.log('L pressed on ' + (scope.focusedNode as Blockly.BlockSvg).type); return true; },
  });
  registry.register({
    id, weight: 100, displayText: 'Log block', associatedKeyboardShortcut: name,
    preconditionFn: (scope) => (onBlock(scope.focusedNode) ? 'enabled' : 'hidden'),
    callback: (scope) => stage.log('menu: ' + (scope.focusedNode as Blockly.BlockSvg).type),
  });
  stage.onDispose(() => { registry.unregister(id); Blockly.ShortcutRegistry.registry.unregister(name); });
  show();
  tour();

  return stage.dispose;
}
