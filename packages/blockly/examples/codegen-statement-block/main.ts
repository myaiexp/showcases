// A statement block generator that negates and wraps its condition correctly
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'cgs_if',
    message0: 'if %1 not %2 do %3',
    args0: [{ type: 'field_checkbox', name: 'NOT', checked: false }, { type: 'input_value', name: 'CONDITION', check: 'Boolean' }, { type: 'input_statement', name: 'THEN' }],
    previousStatement: null,
    nextStatement: null,
    colour: 210,
  },
  { type: 'cgs_log', message0: 'log %1', args0: [{ type: 'field_input', name: 'T', text: 'door is open' }], previousStatement: null, nextStatement: null, colour: 160 },
]);

javascriptGenerator.forBlock['cgs_if'] = (block, generator) => {
  const negate = block.getFieldValue('NOT') === 'TRUE';
  // A '!' in front makes LOGICAL_NOT the strongest operator on the condition's code.
  const condition = generator.valueToCode(block, 'CONDITION', negate ? Order.LOGICAL_NOT : Order.NONE) || 'false';
  // statementToCode generates the inner stack, already indented.
  const then = generator.statementToCode(block, 'THEN');
  return `if (${negate ? '!' : ''}${condition}) {\n${then}}\n`;
};
javascriptGenerator.forBlock['cgs_log'] = (block, generator) => `console.log(${generator.quote_(block.getFieldValue('T'))});\n`;

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [{ type: 'cgs_if', x: 24, y: 24, fields: { NOT: true }, inputs: { CONDITION: { block: { type: 'logic_operation', fields: { OP: 'AND' }, inputs: { A: { block: { type: 'logic_boolean', fields: { BOOL: 'TRUE' } } }, B: { block: { type: 'logic_boolean', fields: { BOOL: 'FALSE' } } } } } }, THEN: { block: { type: 'cgs_log' } } } }],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Tick "not": the condition is wrapped in parentheses because && is weaker than !.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const block = workspace.getTopBlocks()[0]!;
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1400, (i) => block.setFieldValue(i % 2 ? 'TRUE' : 'FALSE', 'NOT'));
  return stage.dispose;
}
