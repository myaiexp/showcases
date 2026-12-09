// ZoomToFitControl adds a fit-everything button to the zoom controls
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { ZoomToFitControl } from '@blockly/zoom-to-fit';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag blocks far apart, then press the new button." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true, wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const fit = new ZoomToFitControl(workspace);
  fit.init();
  stage.onDispose(() => fit.dispose());
  stage.demo(1800, (i) => {
    workspace.getTopBlocks(true)[1]?.moveTo(new Blockly.utils.Coordinate(i % 2 ? 900 : 30, i % 2 ? 600 : 240));
    if (i % 2) stage.after(700, () => workspace.zoomToFit?.());
  });

  return stage.dispose;
}
