// Events.disable and enable, paired in a finally block
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Compare the two buttons." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  let seen = 0;
  let n = 0;
  workspace.addChangeListener((e) => { if (e.type === Blockly.Events.BLOCK_CREATE) stage.say(`create events seen: ${++seen}, blocks: ${workspace.getAllBlocks().length}`); });
  const add = (quiet: boolean) => {
    if (quiet) Blockly.Events.disable();
    try {
      Blockly.serialization.blocks.append({ ...print(quiet ? 'quiet' : 'loud'), x: 30 + (n % 3) * 30, y: 30 + (n++ % 6) * 45 }, workspace);
    } finally {
      if (quiet) Blockly.Events.enable();
    }
    stage.say(`create events seen: ${seen}, blocks: ${workspace.getAllBlocks().length}`);
  };
  stage.button('Add quietly', { onClick: () => add(true) });
  stage.button('Add normally', { onClick: () => add(false) });
  stage.demo(1000, (i) => add(i % 2 === 0));

  return stage.dispose;
}
