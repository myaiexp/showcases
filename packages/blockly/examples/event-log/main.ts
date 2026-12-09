// addChangeListener sees the whole event stream
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Edit the workspace and read the log." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const out = stage.code('Events', 280);
  const lines: string[] = [];
  const note = (text: string) => { lines.unshift(text); lines.length = Math.min(lines.length, 12); out.textContent = lines.join('\n'); };
  workspace.addChangeListener((e) => { if (!e.isUiEvent) note(`${e.type}${'blockId' in e && e.blockId ? ' ' + String(e.blockId).slice(0, 6) : ''}`); });
  let n = 0;
  stage.demo(1100, (i) => {
    const t = workspace.getBlocksByType('math_number', false)[0];
    if (i % 3 === 0) t?.setFieldValue(String(20 + (n++ % 9)), 'NUM');
    else if (i % 3 === 1) workspace.getTopBlocks(true)[0]?.moveBy(i % 2 ? 10 : -10, 0);
    else Blockly.serialization.blocks.append(print('hi'), workspace);
  });

  return stage.dispose;
}
