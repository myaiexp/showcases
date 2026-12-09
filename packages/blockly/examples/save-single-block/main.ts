// serialization.blocks.save and append duplicate a block
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press Duplicate to append another copy." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const json = stage.code('Block JSON', 320);
  const source = () => workspace.getTopBlocks(true)[0]!;
  const dup = () => {
    const state = Blockly.serialization.blocks.save(source())!;
    json.textContent = JSON.stringify(state, null, 1);
    Blockly.serialization.blocks.append({ ...state, x: (state.x ?? 0) + 40, y: (state.y ?? 0) + 40 }, workspace);
  };
  stage.button('Duplicate', { onClick: dup });
  stage.after(600, dup);
  stage.demo(2400, () => { workspace.getTopBlocks(true).slice(2).forEach((b) => b.dispose(false)); dup(); });

  return stage.dispose;
}
