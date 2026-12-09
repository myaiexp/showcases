// Events.setGroup makes several changes undo as one
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Add blocks grouped or ungrouped, then press Undo." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  const out = stage.code('Events', 280);
  const lines: string[] = [];
  const note = (text: string) => { lines.unshift(text); lines.length = Math.min(lines.length, 12); out.textContent = lines.join('\n'); };
  workspace.addChangeListener((e) => { if (!e.isUiEvent) note(`${e.type} group=${e.group ? 'yes' : 'none'}`); });
  let n = 0;
  const three = (grouped: boolean) => {
    const existing = Blockly.Events.getGroup();
    if (grouped && !existing) Blockly.Events.setGroup(true);
    try {
      for (let k = 0; k < 3; k++) Blockly.serialization.blocks.append({ ...print('item ' + ++n), x: 30 + k * 20, y: 30 + (n % 5) * 50 }, workspace);
    } finally {
      if (grouped) Blockly.Events.setGroup(existing);
    }
  };
  stage.button('Add 3 (grouped)', { onClick: () => three(true) });
  stage.button('Add 3 (ungrouped)', { onClick: () => three(false) });
  stage.button('Undo', { onClick: () => workspace.undo(false) });
  stage.demo(1500, (i) => (i % 2 === 0 ? three(true) : workspace.undo(false)));

  return stage.dispose;
}
