// Toolbox blocks with field values, children and shadows
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag the for loop: its inputs come attached." });
  const n = (v: number) => ({ block: { type: 'math_number', fields: { NUM: v } } });
  const toolbox: Record<string, unknown> = { kind: 'flyoutToolbox', contents: [
    { kind: 'block', type: 'math_number', fields: { NUM: 42 } },
    { kind: 'block', type: 'controls_for', inputs: { FROM: n(1), TO: n(10), BY: n(1) } },
    { kind: 'block', type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'replace me' } } } } },
  ] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const fw = workspace.getFlyout()!.getWorkspace();
  stage.demo(1600, (i) => {
    const src = fw.getTopBlocks(true)[i % 3];
    if (src) Blockly.serialization.blocks.append({ ...Blockly.serialization.blocks.save(src)!, x: 340, y: 20 + (i % 4) * 70 }, workspace);
  });

  return stage.dispose;
}
