// Blockly.clipboard.copy and paste move blocks in code
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Select a block, press Copy, then Paste (or use Ctrl+C / Ctrl+V)." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const box = stage.code('Copy data', 300);
  let n = 0;
  const copy = () => {
    const sel = Blockly.common.getSelected();
    const block = sel instanceof Blockly.BlockSvg ? sel : workspace.getTopBlocks(true)[1]!;
    const data = Blockly.clipboard.copy(block);
    box.textContent = JSON.stringify(data, null, 1);
  };
  const paste = () => {
    const data = Blockly.clipboard.getLastCopiedData();
    if (data) Blockly.clipboard.paste(data, workspace, new Blockly.utils.Coordinate(260 + (n % 3) * 30, 40 + (n++ % 5) * 50));
  };
  stage.button('Copy', { onClick: copy });
  stage.button('Paste', { onClick: paste });
  copy();
  stage.demo(1300, (i) => (i % 2 ? paste() : copy()));

  return stage.dispose;
}
