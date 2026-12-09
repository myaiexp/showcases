// Events.setRecordUndo(false) hides programmatic changes from undo
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Add each kind of block, then press Undo." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  let n = 0;
  const add = (undoable: boolean) => {
    const before = Blockly.Events.getRecordUndo();
    if (!undoable) Blockly.Events.setRecordUndo(false);
    try {
      Blockly.serialization.blocks.append({ ...print(undoable ? 'undoable' : 'not undoable'), x: 30 + (n % 3) * 30, y: 30 + (n++ % 6) * 45 }, workspace);
    } finally {
      Blockly.Events.setRecordUndo(before);
    }
    stage.say(`${workspace.getAllBlocks().length} blocks`);
  };
  stage.button('Add undoable', { onClick: () => add(true) });
  stage.button('Add not undoable', { onClick: () => add(false) });
  stage.button('Undo', { onClick: () => workspace.undo(false) });
  stage.demo(1200, (i) => (i % 4 === 3 ? workspace.undo(false) : add(i % 2 === 0)));

  return stage.dispose;
}
