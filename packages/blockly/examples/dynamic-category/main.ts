// A category refilled by a callback each time it opens
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Create a variable with the Variables category, then reopen Sensors." });
  const toolbox: Record<string, unknown> = {
    kind: 'categoryToolbox',
    contents: [
      { kind: 'category', name: 'Sensors', colour: '160', custom: 'SENSOR_BLOCKS' },
      { kind: 'category', name: 'Variables', categorystyle: 'variable_category', custom: 'VARIABLE' },
    ],
  };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  workspace.registerToolboxCategoryCallback('SENSOR_BLOCKS', (ws) => [
    { kind: 'label', text: `${ws.getVariableMap().getAllVariables().length} variable(s) in use` },
    ...ws.getVariableMap().getAllVariables().map((v) => ({ kind: 'block', type: 'text_print', inputs: { TEXT: { block: { type: 'variables_get', fields: { VAR: { id: v.getId() } } } } } })),
  ]);
  const tb = workspace.getToolbox()!;
  const names = ['humidity', 'light', 'door'];
  stage.demo(1800, (i) => {
    if (i < names.length) workspace.getVariableMap().createVariable(names[i]!);
    tb.setSelectedItem(null);
    tb.setSelectedItem(tb.getToolboxItems()[0] as Blockly.IToolboxItem);
  });

  return stage.dispose;
}
