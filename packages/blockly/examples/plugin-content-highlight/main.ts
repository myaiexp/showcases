// ContentHighlight outlines the area the blocks occupy
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { ContentHighlight } from '@blockly/workspace-content-highlight';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag blocks around; the highlight resizes." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true, wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const highlight = new ContentHighlight(workspace);
  highlight.init();
  stage.onDispose(() => highlight.dispose());
  stage.demo(1100, (i) => workspace.getTopBlocks(true)[1]?.moveTo(new Blockly.utils.Coordinate(30 + (i % 3) * 120, 220 + (i % 2) * 90)));

  return stage.dispose;
}
