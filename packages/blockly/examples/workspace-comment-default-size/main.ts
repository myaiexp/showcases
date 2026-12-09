// CommentView.defaultCommentSize sets the size of new comments
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press the button to add a comment at the larger default." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  // A static, page-wide property: set it around the creation only.
  const make = (text: string, x: number, y: number) => {
    const previous = Blockly.comments.CommentView.defaultCommentSize;
    try {
      Blockly.comments.CommentView.defaultCommentSize = new Blockly.utils.Size(280, 120);
      const c = new Blockly.comments.RenderedWorkspaceComment(workspace);
      c.setText(text);
      c.moveTo(new Blockly.utils.Coordinate(x, y));
    } finally {
      Blockly.comments.CommentView.defaultCommentSize = previous;
    }
  };
  make('Created at the larger default size.', 320, 20);
  let n = 0;
  const more = () => make(`Note ${++n}`, 320 + (n % 3) * 20, 170 + (n % 3) * 20);
  stage.button('Add comment', { onClick: more });
  stage.demo(2200, () => { if (n < 2) more(); });

  return stage.dispose;
}
