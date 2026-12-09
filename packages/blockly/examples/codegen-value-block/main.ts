// A value block generator that picks its operator and passes precedence on
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'cgv_compare',
    message0: '%1 %2 %3',
    args0: [
      { type: 'input_value', name: 'LEFT' },
      { type: 'field_dropdown', name: 'OPERATOR', options: [['=', 'EQUALS'], ['<', 'LESS'], ['>', 'GREATER']] },
      { type: 'field_number', name: 'RIGHT', value: 0 },
    ],
    inputsInline: true,
    output: 'Boolean',
    colour: 210,
  },
]);

// A value block's generator returns [code, precedence of its weakest operator].
javascriptGenerator.forBlock['cgv_compare'] = (block, generator) => {
  const OPERATORS: Record<string, string> = { EQUALS: '==', LESS: '<', GREATER: '>' };
  const operator = OPERATORS[block.getFieldValue('OPERATOR')]!;
  const order = operator === '==' ? Order.EQUALITY : Order.RELATIONAL;
  // The strongest operator acting on the left code is this comparison, so pass its order.
  const left = generator.valueToCode(block, 'LEFT', order) || '0';
  const right = block.getFieldValue('RIGHT');
  return [`${left} ${operator} ${right}`, order];
};

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [{ type: 'cgv_compare', x: 24, y: 24, fields: { OPERATOR: 'GREATER', RIGHT: 21 }, inputs: { LEFT: { block: { type: 'math_arithmetic', fields: { OP: 'ADD' }, inputs: { A: { shadow: { type: 'math_number', fields: { NUM: 18 } } }, B: { shadow: { type: 'math_number', fields: { NUM: 5 } } } } } } } }],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Change the operator or the number: the code follows.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const block = workspace.getTopBlocks()[0]!;
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1300, (i) => {
    block.setFieldValue(['GREATER', 'LESS', 'EQUALS'][i % 3]!, 'OPERATOR');
    block.setFieldValue(String(15 + ((i * 4) % 20)), 'RIGHT');
  });
  return stage.dispose;
}
