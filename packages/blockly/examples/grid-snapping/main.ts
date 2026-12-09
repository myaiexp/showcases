// The grid option: spacing, colour and snap to grid
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag a block: it snaps to the nearest grid point when dropped." });
  const SPACINGS = [10, 20, 40];
  let workspace = build(20);

  function build(spacing: number) {
    const ws = stage.own(
      Blockly.inject(stage.root, {
        ...stage.options,
        toolbox,
        grid: { spacing, length: 3, colour: '#8a90a0', snap: true },
      }),
    );
    Blockly.serialization.workspaces.load(program, ws);
    return ws;
  }
  stage.select('Spacing', {
    options: SPACINGS.map((s) => ({ label: `${s}px`, value: s })),
    value: 20,
    onChange: (s) => {
      stage.drop(workspace);
      workspace = build(s);
    },
  });
  // A moved block lands on the grid: nudge the first block by an odd amount.
  stage.demo(1400, (i) => {
    const block = workspace.getTopBlocks(true)[0];
    block?.moveBy(i % 2 ? 7 : -7, i % 2 ? 5 : -5);
  });

  return stage.dispose;
}
