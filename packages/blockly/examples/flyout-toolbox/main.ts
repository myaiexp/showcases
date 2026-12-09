// A flyout toolbox: one set of blocks that is always shown
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag blocks out of the flyout." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: flyout, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  // Cards drop the flyout blocks in themselves, as a drag would.
  const flyoutWs = workspace.getFlyout()!.getWorkspace();
  stage.demo(1500, (i) => {
    const src = flyoutWs.getTopBlocks(true)[i % 5];
    if (src) Blockly.serialization.blocks.append({ ...Blockly.serialization.blocks.save(src)!, x: 330, y: 20 + (i % 4) * 60 }, workspace);
  });

  return stage.dispose;
}
