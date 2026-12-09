// The metrics manager reports view, content and scroll areas
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag the workspace or zoom: the metrics update." });
  const out = stage.code('Metrics (px)', 280);
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, zoom: { controls: true, wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const r = (n: number) => Math.round(n);
  function update() {
    const m = workspace.getMetricsManager();
    const view = m.getViewMetrics();
    const content = m.getContentMetrics();
    const scroll = m.getScrollMetrics();
    const svg = m.getSvgMetrics();
    const tb = m.getToolboxMetrics();
    out.textContent = [
      `svg      ${r(svg.width)} x ${r(svg.height)}`,
      `toolbox  ${r(tb.width)} x ${r(tb.height)}`,
      `view     ${r(view.width)} x ${r(view.height)} at ${r(view.left)}, ${r(view.top)}`,
      `content  ${r(content.width)} x ${r(content.height)} at ${r(content.left)}, ${r(content.top)}`,
      `scroll   ${r(scroll.width)} x ${r(scroll.height)} at ${r(scroll.left)}, ${r(scroll.top)}`,
    ].join('\n');
  }
  workspace.addChangeListener((e) => e.type === Blockly.Events.VIEWPORT_CHANGE && update());
  update();
  stage.demo(600, (i) => {
    workspace.scroll(-30 * Math.sin(i / 3) - 40, -20 * Math.cos(i / 3));
    update();
  });

  return stage.dispose;
}
