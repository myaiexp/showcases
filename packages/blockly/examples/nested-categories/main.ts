// Categories inside categories, collapsed or expanded
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click Loops and Math to open and close the groups." });
  const toolbox: Record<string, unknown> = {
    kind: 'categoryToolbox',
    contents: [
      { kind: 'category', name: 'Logic', categorystyle: 'logic_category', contents: [{ kind: 'block', type: 'controls_if' }, { kind: 'block', type: 'logic_compare' }] },
      { kind: 'category', name: 'Control', categorystyle: 'loop_category', contents: [
        { kind: 'category', name: 'Repeat', categorystyle: 'loop_category', contents: [{ kind: 'block', type: 'controls_repeat_ext' }, { kind: 'block', type: 'controls_for' }] },
        { kind: 'category', name: 'While', categorystyle: 'loop_category', contents: [{ kind: 'block', type: 'controls_whileUntil' }] },
      ] },
      { kind: 'category', name: 'Math', categorystyle: 'math_category', expanded: true, contents: [
        { kind: 'category', name: 'Numbers', categorystyle: 'math_category', contents: [{ kind: 'block', type: 'math_number' }, { kind: 'block', type: 'math_random_int' }] },
        { kind: 'category', name: 'Arithmetic', categorystyle: 'math_category', contents: [{ kind: 'block', type: 'math_arithmetic' }, { kind: 'block', type: 'math_modulo' }] },
      ] },
    ],
  };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1500, (i) => {
    const items = tb.getToolboxItems().filter((t) => t.isSelectable());
    tb.setSelectedItem(items[i % items.length] ?? null);
  });

  return stage.dispose;
}
