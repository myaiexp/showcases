// WorkspaceSvg.configureContextMenu appends to the background menu
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click the empty workspace." });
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
  workspace.configureContextMenu = (items) => {
    const scope = { focusedNode: workspace } as Blockly.ContextMenuRegistry.Scope;
    items.push({ id: 'aphello', scope, weight: 100, text: 'Hello, World!', enabled: true, callback: () => stage.log('Hello, World!') });
    items.push({ id: 'apcount', scope, weight: 101, text: `Count blocks (${workspace.getAllBlocks().length})`, enabled: true, callback: () => stage.log(`${workspace.getAllBlocks().length} blocks`) });
  };
  panel.previousElementSibling!.textContent = 'Workspace menu';
  const refresh = () => { const items = [] as Blockly.ContextMenuRegistry.ContextMenuOption[]; workspace.configureContextMenu!(items, new Event('contextmenu')); panel.textContent = menuText(workspace) + '\n+ hook: ' + items.map((i) => (i as { text: string }).text).join(', '); };
  refresh();
  stage.demo(1500, (i) => { Blockly.serialization.blocks.append({ type: 'logic_boolean', x: 300 + (i % 3) * 30, y: 30 + (i % 5) * 30 }, workspace); refresh(); });

  return stage.dispose;
}
