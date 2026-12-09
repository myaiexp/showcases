// registerCommentOptions adds menu items to create workspace comments
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click the workspace background and add a comment." });
  // The comment items are page-wide: add them only if missing, remove only what this mount added.
  const registry = Blockly.ContextMenuRegistry.registry;
  const added = !registry.getItem('commentCreate');
  if (added) Blockly.ContextMenuItems.registerCommentOptions();
  stage.onDispose(() => {
    if (added) ['commentCreate', 'commentDuplicate', 'commentDelete'].forEach((id) => registry.unregister(id));
  });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const comment = new Blockly.comments.RenderedWorkspaceComment(workspace);
  comment.setText('Sensor loop: keep it under 10 readings per second.');
  comment.setSize(new Blockly.utils.Size(220, 100));
  comment.moveTo(new Blockly.utils.Coordinate(330, 30));
  stage.demo(1600, (i) => comment.moveTo(new Blockly.utils.Coordinate(330 + (i % 2) * 30, 30 + (i % 2) * 20)));

  return stage.dispose;
}
