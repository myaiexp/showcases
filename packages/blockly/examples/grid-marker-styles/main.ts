// Grid length makes dots, crosses or graph paper
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Pick a marker length and see the grid change." });
  const LENGTHS = [
    { label: 'Invisible (0)', value: 0 },
    { label: 'Dots (1)', value: 1 },
    { label: 'Crosses (5)', value: 5 },
    { label: 'Graph paper (20)', value: 20 },
  ];
  let workspace = build(1);
  function build(length: number) {
    const ws = stage.own(
      Blockly.inject(stage.root, { ...stage.options, toolbox: flyout, grid: { spacing: 20, length, colour: '#6f7790' } }),
    );
    Blockly.serialization.workspaces.load(program, ws);
    return ws;
  }
  const choose = (length: number) => {
    stage.drop(workspace);
    workspace = build(length);
  };
  stage.select('Length', { options: LENGTHS, value: 1, onChange: choose });
  // Cards cycle through the four looks.
  stage.demo(1600, (i) => choose(LENGTHS[(i + 1) % LENGTHS.length]!.value));

  return stage.dispose;
}
