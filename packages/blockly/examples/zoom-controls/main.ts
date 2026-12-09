// The zoom option: on-screen buttons, wheel and pinch
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click the + and - buttons, or scroll the wheel over the workspace." });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox,
      trashcan: true,
      zoom: { controls: true, wheel: true, pinch: true, startScale: 1 },
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);

  workspace.addChangeListener((e) => {
    if (e.type === Blockly.Events.VIEWPORT_CHANGE) stage.say(`scale ${workspace.scale.toFixed(2)}`);
  });
  stage.button('Zoom in', { onClick: () => workspace.zoomCenter(1) });
  stage.button('Zoom out', { onClick: () => workspace.zoomCenter(-1) });
  stage.button('Reset', { onClick: () => { workspace.setScale(1); workspace.scrollCenter(); } });

  // Cards have no pointer: breathe the zoom in code.
  stage.demo(700, (i) => workspace.zoomCenter(i % 8 < 4 ? 1 : -1));

  return stage.dispose;
}
