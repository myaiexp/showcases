// sep items split categories and space out flyout blocks
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Open Math: the blocks are grouped by gaps." });
  const toolbox: Record<string, unknown> = {
    kind: 'categoryToolbox',
    contents: [
      { kind: 'category', name: 'Logic', categorystyle: 'logic_category', contents: [{ kind: 'block', type: 'controls_if' }, { kind: 'block', type: 'logic_compare' }] },
      { kind: 'sep' },
      { kind: 'category', name: 'Math', categorystyle: 'math_category', contents: [
        { kind: 'block', type: 'math_number' },
        { kind: 'sep', gap: '60' },
        { kind: 'block', type: 'math_arithmetic' },
        { kind: 'sep', gap: '8' },
        { kind: 'block', type: 'math_modulo' },
      ] },
      { kind: 'sep', cssConfig: { container: 'gapLine' } },
      { kind: 'category', name: 'Text', categorystyle: 'text_category', contents: [{ kind: 'block', type: 'text' }, { kind: 'block', type: 'text_print' }] },
    ],
  };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1500, (i) => tb.setSelectedItem(tb.getToolboxItems().filter((t) => t.isSelectable())[i % 3] ?? null));

  return stage.dispose;
}
