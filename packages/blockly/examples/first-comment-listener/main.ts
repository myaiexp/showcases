// A listener that removes itself once its event arrives
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Add a comment to a block through its menu." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, comments: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  stage.say('Waiting for your first comment...');
  function onFirstComment(e: Blockly.Events.Abstract) {
    if (e.type === Blockly.Events.BLOCK_CHANGE) {
      const change = e as Blockly.Events.BlockChange;
      if (change.element === 'comment' && !change.oldValue && change.newValue) {
        stage.say('Congratulations on creating your first comment! (listener removed)');
        workspace.removeChangeListener(onFirstComment);
      }
    }
  }
  workspace.addChangeListener(onFirstComment);
  stage.after(1800, () => workspace.getTopBlocks(true)[0]?.setCommentText('first!'));

  return stage.dispose;
}
