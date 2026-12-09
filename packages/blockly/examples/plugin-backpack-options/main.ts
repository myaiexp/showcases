// Backpack options: filled icon, empty open, menu entries
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { Backpack } from '@blockly/workspace-backpack/dist/index.js';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click the workspace background: Copy All to Backpack." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true, wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const backpack = new Backpack(workspace, {
    allowEmptyBackpackOpen: false,
    useFilledBackpackImage: true,
    skipSerializerRegistration: true,
    contextMenu: { emptyBackpack: true, removeFromBackpack: true, copyToBackpack: true, copyAllToBackpack: true, pasteAllToBackpack: true },
  });
  backpack.init();
  stage.onDispose(() => {
    backpack.dispose();
    ['copy_to_backpack', 'remove_from_backpack', 'empty_backpack', 'copy_all_to_backpack', 'paste_all_from_backpack'].forEach((id) => {
      if (Blockly.ContextMenuRegistry.registry.getItem(id)) Blockly.ContextMenuRegistry.registry.unregister(id);
    });
  });
  stage.demo(1600, (i) => {
    if (i % 2 === 0) backpack.addBlocks(workspace.getTopBlocks(true));
    else backpack.empty();
    stage.say(`filled image on: ${backpack.getCount()} item(s)`);
  });

  return stage.dispose;
}
