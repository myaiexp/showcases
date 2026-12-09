// The plugins option swaps in a MetricsManager subclass
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** Doubles the scrollable padding around the content (the stock manager adds half a screen). */
class RoomyMetrics extends Blockly.MetricsManager {
  override getScrollMetrics(getWorkspaceCoordinates?: boolean, cachedViewMetrics?: Blockly.MetricsManager.ContainerRegion, cachedContentMetrics?: Blockly.MetricsManager.ContainerRegion) {
    const m = super.getScrollMetrics(getWorkspaceCoordinates, cachedViewMetrics, cachedContentMetrics);
    const grow = 300;
    return { ...m, left: m.left - grow, top: m.top - grow, width: m.width + 2 * grow, height: m.height + 2 * grow };
  }
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle the replacement and drag the workspace as far as it goes." });
  let workspace = build(true);
  function build(custom: boolean) {
    const ws = stage.own(
      Blockly.inject(stage.root, { ...stage.options, toolbox, plugins: custom ? { metricsManager: RoomyMetrics } : {} }),
    );
    Blockly.serialization.workspaces.load(program, ws);
    stage.say(custom ? 'RoomyMetrics: 300px extra scroll room' : 'Stock MetricsManager');
    return ws;
  }
  const choose = (custom: boolean) => {
    stage.drop(workspace);
    workspace = build(custom);
  };
  stage.toggle('Roomy metrics', { checked: true, onChange: choose });
  stage.demo(1800, (i) => workspace.scroll(i % 2 ? 260 : 0, i % 2 ? 180 : 0));

  return stage.dispose;
}
