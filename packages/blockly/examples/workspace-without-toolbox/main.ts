// Injecting with no toolbox: just a canvas of blocks
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Blocks are loaded from JSON; there is no toolbox to add more." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options }));
  Blockly.serialization.workspaces.load(program, workspace);
  workspace.scrollCenter();
  stage.say('no toolbox: scrollbars, trashcan and menu items default to false');
  stage.demo(1500, (i) => {
    workspace.getBlocksByType('text').forEach((b) => b.setFieldValue(i % 2 ? 'Fan on' : 'Fan off', 'TEXT'));
  });

  return stage.dispose;
}
