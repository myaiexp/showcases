// --commentFillColour and --commentBorderColour style comments
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "The comment uses the custom colours." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const comment = new Blockly.comments.RenderedWorkspaceComment(workspace);
  comment.setText('Gold border, teal fill.');
  comment.setSize(new Blockly.utils.Size(220, 90));
  comment.moveTo(new Blockly.utils.Coordinate(340, 40));
  stage.demo(1500, (i) => comment.setCollapsed(i % 3 === 2));

  return stage.dispose;
}
