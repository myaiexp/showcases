// ScrollOptions adds wheel scroll and scroll-at-the-edge dragging
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { ScrollBlockDragger, ScrollMetricsManager, ScrollOptions } from '@blockly/plugin-scroll-options';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag a block to the edge; scroll with the wheel." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, plugins: { blockDragger: ScrollBlockDragger, metricsManager: ScrollMetricsManager }, move: { wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const plugin = new ScrollOptions(workspace);
  plugin.init({ edgeScrollOptions: { slowBlockSpeed: 0.2 } });
  stage.toggle('Wheel scroll', { checked: true, onChange: (v) => (v ? plugin.enableWheelScroll() : plugin.disableWheelScroll()) });
  stage.toggle('Edge scroll', { checked: true, onChange: (v) => (v ? plugin.enableEdgeScroll() : plugin.disableEdgeScroll()) });
  stage.demo(700, (i) => workspace.scroll(-10 * (i % 12), -8 * (i % 8)));

  return stage.dispose;
}
