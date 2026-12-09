// custom: 'VARIABLE', 'VARIABLE_DYNAMIC' and 'PROCEDURE'
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Open each dynamic category and use its create buttons." });
  const toolbox: Record<string, unknown> = {
    kind: 'categoryToolbox',
    contents: [
      { kind: 'category', name: 'Variables', categorystyle: 'variable_category', custom: 'VARIABLE' },
      { kind: 'category', name: 'Typed variables', categorystyle: 'variable_dynamic_category', custom: 'VARIABLE_DYNAMIC' },
      { kind: 'category', name: 'Functions', categorystyle: 'procedure_category', custom: 'PROCEDURE' },
    ],
  };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1500, (i) => tb.setSelectedItem(tb.getToolboxItems()[i % 3] ?? null));

  return stage.dispose;
}
