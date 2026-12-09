// weight orders items and a separator template draws a line
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click a block." });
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
  const mine = (name: string, weight: number): Blockly.ContextMenuRegistry.RegistryItem => ({
    id: `apw_${name}_${uid}`, weight, displayText: `${name} (weight ${weight})`,
    preconditionFn: (scope) => (scope.focusedNode instanceof Blockly.BlockSvg && scope.focusedNode.workspace === workspace ? 'enabled' : 'hidden'),
    callback: () => stage.log(name),
  });
  const items: Blockly.ContextMenuRegistry.RegistryItem[] = [
    mine('Early', 0.5), mine('Middle', 5.5),
    { id: `apw_sep_${uid}`, scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK, weight: 6, separator: true },
    mine('Late', 50),
  ];
  items.forEach((i) => registry.register(i));
  stage.onDispose(() => items.forEach((i) => registry.unregister(i.id)));
  show();
  tour();

  return stage.dispose;
}
