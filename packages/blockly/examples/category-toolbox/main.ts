// A category toolbox: sets of blocks opened from a list
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click a category to open its flyout." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1400, (i) => {
    const items = tb.getToolboxItems().filter((t) => t.isSelectable());
    tb.setSelectedItem(items[i % items.length] ?? null);
  });

  return stage.dispose;
}
