// The callback location creates a block where the menu opened
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import { menuText } from '../../shared/menu-readout.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click an empty spot and choose \"Add note here\"." });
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
  const id = `apnote_${uid}`;
  const addAt = (px: Blockly.utils.Coordinate) => {
    const ws = Blockly.utils.svgMath.screenToWsCoordinates(workspace, px);
    Blockly.serialization.blocks.append({ type: 'text_print', x: ws.x, y: ws.y, inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'note' } } } } }, workspace);
  };
  registry.register({
    id, weight: 100, displayText: 'Add note here',
    preconditionFn: (scope) => (scope.focusedNode === workspace ? 'enabled' : 'hidden'),
    callback: (_scope, _open, _select, location) => { if (location) addAt(location); },
  });
  stage.onDispose(() => registry.unregister(id));
  show(workspace);
  panel.previousElementSibling!.textContent = 'Workspace menu';
  const box = workspace.getInjectionDiv().getBoundingClientRect();
  stage.demo(1400, (i) => addAt(new Blockly.utils.Coordinate(box.left + 340 + (i % 3) * 60, box.top + 60 + (i % 4) * 50)));

  return stage.dispose;
}
