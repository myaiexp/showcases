// Block.setCommentText adds a comment icon with a text bubble
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Right-click a block, choose Add Comment, and type." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, comments: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const notes = ['Fan comes on above 24 degrees.', 'Runs three sensor checks.'];
  const targets = () => workspace.getTopBlocks(true).flatMap((b) => b.getDescendants(true)).filter((b) => b.type === 'controls_if' || b.type === 'controls_repeat_ext');
  targets().forEach((b, i) => b.setCommentText(notes[i] ?? ''));
  stage.demo(1800, (i) => {
    const b = targets()[i % 2];
    const icon = b?.getIcon(Blockly.icons.IconType.COMMENT) as Blockly.icons.CommentIcon | undefined;
    targets().forEach((t) => (t.getIcon(Blockly.icons.IconType.COMMENT) as Blockly.icons.CommentIcon | undefined)?.setBubbleVisible(false));
    icon?.setBubbleVisible(true);
  });

  return stage.dispose;
}
