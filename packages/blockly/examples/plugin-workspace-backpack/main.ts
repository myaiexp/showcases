// Backpack: carry blocks between sessions or workspaces
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { Backpack } from '@blockly/workspace-backpack/dist/index.js';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click a block: Copy to Backpack. Click the backpack." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true, wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  // The plugin registers context menu items page-wide; the serializer is skipped and the items are removed on dispose.
  const backpack = new Backpack(workspace, { skipSerializerRegistration: true });
  backpack.init();
  stage.onDispose(() => {
    backpack.dispose();
    ['copy_to_backpack', 'remove_from_backpack', 'empty_backpack', 'copy_all_to_backpack', 'paste_all_from_backpack'].forEach((id) => {
      if (Blockly.ContextMenuRegistry.registry.getItem(id)) Blockly.ContextMenuRegistry.registry.unregister(id);
    });
  });
  const report = () => stage.say(`backpack holds ${backpack.getCount()} block(s)`);
  stage.button('Add selected', { onClick: () => { const s = Blockly.common.getSelected(); if (s instanceof Blockly.BlockSvg) backpack.addBlock(s); report(); } });
  stage.button('Empty', { onClick: () => { backpack.empty(); report(); } });
  report();
  stage.demo(1200, (i) => {
    if (i % 5 === 4) backpack.empty();
    else { const b = workspace.getAllBlocks(true).filter((x) => !x.isShadow())[i % 5]; if (b) backpack.addBlock(b); }
    report();
  });

  return stage.dispose;
}
