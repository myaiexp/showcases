// maxInstances caps individual block types
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag a second if block: the flyout greys it out." });
  const workspace = stage.own(
    Blockly.inject(stage.root, { ...stage.options, toolbox: flyout, maxInstances: { controls_if: 1, math_number: 2 } }),
  );
  const report = () => stage.say(`if: ${workspace.remainingCapacityOfType('controls_if')} left, number: ${workspace.remainingCapacityOfType('math_number')} left`);
  workspace.addChangeListener(report);
  report();
  let n = 0;
  stage.demo(900, () => {
    if (workspace.remainingCapacityOfType('math_number') <= 0) {
      workspace.getBlocksByType('math_number').filter((b) => !b.isShadow()).forEach((b) => b.dispose());
      n = 0;
      return;
    }
    Blockly.serialization.blocks.append({ type: 'math_number', x: 260, y: 40 + n * 50, fields: { NUM: 20 + n } }, workspace);
    n++;
  });

  return stage.dispose;
}
