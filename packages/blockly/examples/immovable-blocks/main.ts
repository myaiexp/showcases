// setMovable(false) pins a block; dragging then pans the workspace
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Try dragging the top block, then toggle Movable." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const top = workspace.getTopBlocks(true)[0]!;
  const apply = (movable: boolean) => { top.setMovable(movable); top.setDeletable(movable); stage.say(`top block movable: ${top.isMovable()}`); };
  apply(false);
  stage.toggle('Movable', { checked: false, onChange: apply });
  stage.demo(1800, (i) => apply(i % 2 === 1));

  return stage.dispose;
}
