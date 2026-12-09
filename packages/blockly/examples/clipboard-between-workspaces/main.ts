// Copy data pasted into a second workspace
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Select a block on the left and press Send right." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const side = stage.aside(stage.preview ? 300 : 400);
  side.style.padding = '0';
  const holder = document.createElement('div');
  holder.style.cssText = 'width:100%;height:100%';
  side.append(holder);
  const other = stage.own(Blockly.inject(holder, { ...stage.options, zoom: { startScale: 0.9 } }));
  let n = 0;
  const send = () => {
    const sel = Blockly.common.getSelected();
    const block = sel instanceof Blockly.BlockSvg && sel.workspace === workspace ? sel : workspace.getTopBlocks(true)[(n) % 2]!;
    const data = Blockly.clipboard.copy(block);
    if (data) Blockly.clipboard.paste(data, other, new Blockly.utils.Coordinate(20, 20 + (n++ % 4) * 90));
  };
  stage.button('Send right', { onClick: send });
  stage.demo(1500, send);

  return stage.dispose;
}
