// minScale, maxScale and scaleSpeed bound and pace the zoom
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Zoom all the way in or out: the scale stops at minScale and maxScale." });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox,
      zoom: { controls: true, wheel: true, startScale: 1, minScale: 0.6, maxScale: 1.6, scaleSpeed: 1.5 },
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);
  const report = () => stage.say(`scale ${workspace.scale.toFixed(3)} (limits 0.6 to 1.6, 1.5x per step)`);
  workspace.addChangeListener((e) => e.type === Blockly.Events.VIEWPORT_CHANGE && report());
  report();
  stage.button('Zoom in', { onClick: () => workspace.zoomCenter(1) });
  stage.button('Zoom out', { onClick: () => workspace.zoomCenter(-1) });
  stage.demo(800, (i) => workspace.zoomCenter(i % 6 < 3 ? 1 : -1));

  return stage.dispose;
}
