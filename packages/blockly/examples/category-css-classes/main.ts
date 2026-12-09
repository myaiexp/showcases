// cssConfig puts your own classes on parts of a category
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Select a category to see the selected-row rule." });
  const toolbox: Record<string, unknown> = { kind: 'categoryToolbox', contents: [
    { kind: 'category', name: 'Home', cssConfig: { row: 'blocklyToolboxCategory tbHome' }, contents: [{ kind: 'block', type: 'controls_if' }, { kind: 'block', type: 'logic_boolean' }] },
    { kind: 'category', name: 'Work', cssConfig: { row: 'blocklyToolboxCategory tbWork' }, contents: [{ kind: 'block', type: 'controls_repeat_ext' }, { kind: 'block', type: 'text_print' }] },
  ] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1400, (i) => tb.setSelectedItem(tb.getToolboxItems()[i % 2] ?? null));

  return stage.dispose;
}
