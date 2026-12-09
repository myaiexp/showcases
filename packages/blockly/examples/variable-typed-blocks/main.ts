// Typed getter and setter blocks with a dynamic category and create button
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Typed blocks: the dropdown lists only Panda variables, and connections check 'Panda'.
Blockly.defineBlocksWithJsonArray([
  { type: 'vtb_get_panda', message0: '%1', args0: [{ type: 'field_variable', name: 'VAR', variable: 'panda', variableTypes: ['Panda'], defaultType: 'Panda' }], output: 'Panda', colour: 20 },
  { type: 'vtb_set_panda', message0: 'set %1 to %2', args0: [{ type: 'field_variable', name: 'VAR', variable: 'panda', variableTypes: ['Panda'], defaultType: 'Panda' }, { type: 'input_value', name: 'VALUE', check: 'Panda' }], previousStatement: null, nextStatement: null, colour: 20 },
  { type: 'vtb_new_panda', message0: 'new panda named %1', args0: [{ type: 'field_input', name: 'NAME', text: 'Bao' }], output: 'Panda', colour: 20 },
  { type: 'vtb_feed', message0: 'feed %1', args0: [{ type: 'input_value', name: 'WHO', check: 'Panda' }], previousStatement: null, nextStatement: null, colour: 20 },
]);
javascriptGenerator.forBlock['vtb_get_panda'] = (b, g) => [g.getVariableName(b.getFieldValue('VAR')), Order.ATOMIC];
javascriptGenerator.forBlock['vtb_set_panda'] = (b, g) => `${g.getVariableName(b.getFieldValue('VAR'))} = ${g.valueToCode(b, 'VALUE', Order.ASSIGNMENT) || 'null'};\n`;
javascriptGenerator.forBlock['vtb_new_panda'] = (b, g) => [`{ name: ${g.quote_(b.getFieldValue('NAME'))} }`, Order.ATOMIC];
javascriptGenerator.forBlock['vtb_feed'] = (b, g) => `feed(${g.valueToCode(b, 'WHO', Order.NONE) || 'null'});\n`;

const state = {
  variables: [{ name: 'bao', id: 'p1', type: 'Panda' }, { name: 'meimei', id: 'p2', type: 'Panda' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: 'vtb_set_panda', x: 24, y: 24, fields: { VAR: { id: 'p1' } }, inputs: { VALUE: { block: { type: 'vtb_new_panda', fields: { NAME: 'Bao' } } } }, next: { block: { type: 'vtb_feed', inputs: { WHO: { block: { type: 'vtb_get_panda', fields: { VAR: { id: 'p1' } } } } } } } },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 460, hint: 'Open Pandas in the toolbox, press Create panda, then use the typed blocks.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      zoom: { startScale: 1 },
      toolbox: stage.preview ? undefined : {
        kind: 'categoryToolbox',
        contents: [{ kind: 'category', name: 'Pandas', colour: '20', custom: 'VTB_PANDAS' }, { kind: 'category', name: 'Values', colour: '20', contents: [{ kind: 'block', type: 'vtb_new_panda' }, { kind: 'block', type: 'vtb_feed' }] }],
      },
    }),
  );
  // A dynamic category: Blockly calls this each time the flyout opens.
  workspace.registerToolboxCategoryCallback('VTB_PANDAS', (ws) => [
    { kind: 'button', text: 'Create panda', callbackkey: 'vtb_create' },
    ...ws.getVariableMap().getVariablesOfType('Panda').flatMap((v) => [{ kind: 'block', type: 'vtb_get_panda', fields: { VAR: { id: v.getId() } } }]),
    { kind: 'block', type: 'vtb_set_panda' },
  ]);
  // The button creates a variable of type Panda (it prompts for the name).
  workspace.registerButtonCallback('vtb_create', (button) => Blockly.Variables.createVariableButtonHandler(button.getTargetWorkspace() as Blockly.WorkspaceSvg, undefined, 'Panda'));
  Blockly.serialization.workspaces.load(state, workspace);

  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const vars = stage.code('Variables by type', stage.preview ? 220 : 280);
  const update = () => {
    code.textContent = javascriptGenerator.workspaceToCode(workspace);
    vars.textContent = workspace.getVariableMap().getAllVariables().map((v) => `${v.getName()}: ${v.getType()}`).join('\n');
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const names = ['lulu', 'qiqi', 'mochi'];
  stage.demo(1600, (i) => {
    const set = workspace.getTopBlocks()[0]!;
    const all = workspace.getVariableMap().getVariablesOfType('Panda');
    if (all.length < 5) workspace.getVariableMap().createVariable(names[i % 3]! + i, 'Panda');
    set.setFieldValue(all[i % all.length]!.getId(), 'VAR');
  });
  return stage.dispose;
}
