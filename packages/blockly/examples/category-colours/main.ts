// Category colour as a hue, a hex value or a theme style
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Compare the coloured bars." });
  const toolbox: Record<string, unknown> = { kind: 'categoryToolbox', contents: [
    { kind: 'category', name: 'Hue 20', colour: '20', contents: [{ kind: 'block', type: 'text_print' }] },
    { kind: 'category', name: 'Hex #6c5ce7', colour: '#6c5ce7', contents: [{ kind: 'block', type: 'controls_if' }] },
    { kind: 'category', name: 'Style', categorystyle: 'math_category', contents: [{ kind: 'block', type: 'math_number' }] },
  ] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1400, (i) => tb.setSelectedItem(tb.getToolboxItems()[i % 3] ?? null));

  return stage.dispose;
}
