// trashcan and maxTrashcanContents keep deleted blocks
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Delete blocks with the Delete key, then click the trashcan." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, maxTrashcanContents: 3 }));
  Blockly.serialization.workspaces.load(program, workspace);
  stage.button('Delete last block', { onClick: () => workspace.getAllBlocks(true).at(-1)?.dispose(true) });
  stage.button('Add a block', { onClick: () => add() });
  let n = 0;
  function add() {
    Blockly.serialization.blocks.append(
      { type: 'text_print', x: 280, y: 40 + (n++ % 6) * 40, inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: `note ${n}` } } } } },
      workspace,
    );
  }
  stage.demo(800, (i) => {
    if (i % 2 === 0) add();
    else workspace.getTopBlocks(false).find((b) => b.type === 'text_print')?.dispose(true);
  });

  return stage.dispose;
}
