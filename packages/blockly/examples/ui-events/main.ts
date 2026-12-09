// Selection, clicks, viewport and toolbox events are UI events
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click blocks, scroll and open categories." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const out = stage.code('Events', 280);
  const lines: string[] = [];
  const note = (text: string) => { lines.unshift(text); lines.length = Math.min(lines.length, 12); out.textContent = lines.join('\n'); };
  workspace.addChangeListener((e) => { if (e.isUiEvent) note(e.type); });
  const tb = workspace.getToolbox()!;
  stage.demo(1000, (i) => {
    const blocks = workspace.getAllBlocks(true).filter((b) => !b.isShadow());
    if (i % 3 === 0) Blockly.common.setSelected(blocks[i % blocks.length]!);
    else if (i % 3 === 1) workspace.scroll(-20 * i, -10);
    else tb.setSelectedItem(tb.getToolboxItems()[i % 4] ?? null);
  });

  return stage.dispose;
}
