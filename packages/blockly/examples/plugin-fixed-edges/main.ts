// FixedEdgesMetricsManager pins the top and left of the workspace
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { FixedEdgesMetricsManager } from '@blockly/fixed-edges';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag the workspace up and left: it stops at the edge." });
  FixedEdgesMetricsManager.setFixedEdges({ top: true, left: true });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, plugins: { metricsManager: FixedEdgesMetricsManager }, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  stage.demo(800, (i) => workspace.scroll(i % 2 ? 0 : -200, i % 2 ? 0 : -140));

  return stage.dispose;
}
