// PositionedMinimap: a small overview that sits on the workspace
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { PositionedMinimap } from '@blockly/workspace-minimap';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Scroll or zoom the workspace and watch the minimap." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, zoom: { controls: true, wheel: true }, move: { wheel: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const minimap = new PositionedMinimap(workspace);
  minimap.init();
  stage.onDispose(() => minimap.dispose());
  stage.demo(700, (i) => workspace.scroll(-60 * Math.abs(Math.sin(i / 4)), -40 * Math.abs(Math.cos(i / 4))));

  return stage.dispose;
}
