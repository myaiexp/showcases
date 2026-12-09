// setDragStrategy changes how one block handles drags
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** Keeps the block on its starting row: only the x coordinate follows the pointer. */
class RailStrategy extends Blockly.dragging.BlockDragStrategy {
  override drag(newLoc: Blockly.utils.Coordinate, e?: PointerEvent | KeyboardEvent): void {
    super.drag(new Blockly.utils.Coordinate(newLoc.x, this.startLoc?.y ?? newLoc.y), e);
  }
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag the repeat block: it only moves sideways." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const rail = workspace.getTopBlocks(true).find((b) => b.type === 'controls_repeat_ext')!;
  const strategy = new RailStrategy(rail);
  rail.setDragStrategy(strategy);
  stage.say('repeat block: horizontal only');
  // A card has no pointer: run the same drag protocol by hand.
  stage.demo(1500, (i) => {
    const start = rail.getRelativeToSurfaceXY();
    strategy.startDrag();
    strategy.drag(new Blockly.utils.Coordinate(start.x + (i % 2 ? -60 : 60), start.y + 80));
    strategy.endDrag(undefined, 'drop' as never);
  });

  return stage.dispose;
}
