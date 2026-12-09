// maxBlocks caps how many blocks the user may create
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag blocks out until the budget is spent." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: flyout, maxBlocks: 6 }));
  Blockly.serialization.workspaces.load(
    { blocks: { languageVersion: 0, blocks: [{ type: 'controls_repeat_ext', x: 20, y: 20, inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } } } }] } },
    workspace,
  );
  const report = () => stage.say(`${workspace.remainingCapacity()} of 6 blocks left`);
  workspace.addChangeListener(report);
  report();
  // Cards place a block every moment until the budget runs out, then clear it.
  let n = 0;
  stage.demo(700, () => {
    if (workspace.remainingCapacity() <= 0) {
      workspace.getTopBlocks().slice(1).forEach((b) => b.dispose());
      n = 0;
      return;
    }
    Blockly.serialization.blocks.append({ type: 'text_print', x: 40 + (n % 3) * 30, y: 130 + n * 24, inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'tick' } } } } }, workspace);
    n++;
  });

  return stage.dispose;
}
