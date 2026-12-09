// Toolbox blocks can carry comments, collapse and more state
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag the commented block into the workspace." });
  const toolbox: Record<string, unknown> = { kind: 'flyoutToolbox', contents: [
    { kind: 'block', type: 'controls_if', icons: { comment: { text: 'Turns the fan on above 24 degrees.', pinned: false, height: 80, width: 160 } } },
    { kind: 'block', type: 'controls_repeat_ext', collapsed: true },
    { kind: 'block', type: 'text_print', disabled: 'true' },
  ] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const fw = workspace.getFlyout()!.getWorkspace();
  stage.demo(1600, (i) => {
    const src = fw.getTopBlocks(true)[i % 2];
    if (src) Blockly.serialization.blocks.append({ ...Blockly.serialization.blocks.save(src)!, x: 330, y: 20 + (i % 4) * 70 }, workspace);
  });

  return stage.dispose;
}
