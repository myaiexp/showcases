// Dummy, value, end-row and statement inputs with different alignments
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.Blocks['bdit_order_form'] = {
  init: function (this: Blockly.Block) {
    const { Align } = Blockly.inputs;
    // A dummy input holds fields only and has no connection.
    this.appendDummyInput('TITLE').setAlign(Align.CENTRE).appendField('Coffee order');
    // Value inputs take a block that returns a value; setCheck limits which.
    this.appendValueInput('DRINK').setCheck('String').setAlign(Align.RIGHT).appendField('drink');
    this.appendValueInput('SHOTS').setCheck('Number').setAlign(Align.RIGHT).appendField('extra shots');
    // An end-row input forces the next input onto a new row in inline mode.
    this.appendEndRowInput('NOTE').appendField('note:').appendField(new Blockly.FieldTextInput('oat milk'), 'NOTE');
    // A statement input holds a stack of blocks.
    this.appendStatementInput('EXTRAS').setCheck('bdit_extra').appendField('add-ons');
    this.setOutput(false);
    this.setColour(20);
    this.setInputsInline(true);
  },
};
Blockly.Blocks['bdit_extra'] = {
  init: function (this: Blockly.Block) {
    this.appendDummyInput().appendField(new Blockly.FieldDropdown([['syrup', 'syrup'], ['cream', 'cream'], ['cinnamon', 'cinnamon']]), 'EXTRA');
    this.setPreviousStatement(true, 'bdit_extra');
    this.setNextStatement(true, 'bdit_extra');
    this.setColour(50);
  },
};

javascriptGenerator.forBlock['bdit_order_form'] = (block, gen) => {
  const drink = gen.valueToCode(block, 'DRINK', Order.NONE) || "'filter'";
  const shots = gen.valueToCode(block, 'SHOTS', Order.NONE) || '0';
  const extras = gen.statementToCode(block, 'EXTRAS').trim().split('\n').filter(Boolean);
  return `order(${drink}, ${shots}, ${JSON.stringify(block.getFieldValue('NOTE'))}, [${extras.join(' ')}]);\n`;
};
javascriptGenerator.forBlock['bdit_extra'] = (block) => `'${block.getFieldValue('EXTRA')}',\n`;

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'bdit_order_form',
        x: 20,
        y: 20,
        inputs: {
          DRINK: { shadow: { type: 'text', fields: { TEXT: 'flat white' } } },
          SHOTS: { shadow: { type: 'math_number', fields: { NUM: 1 } } },
          EXTRAS: { block: { type: 'bdit_extra', fields: { EXTRA: 'syrup' }, next: { block: { type: 'bdit_extra', fields: { EXTRA: 'cinnamon' } } } } },
        },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each row of the block is one input: dummy, value, end-row, statement.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 0.9 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1400, (i) => {
    const form = workspace.getTopBlocks()[0]!;
    form.setFieldValue(['oat milk', 'extra hot', 'no foam'][i % 3]!, 'NOTE');
    form.getInputTargetBlock('SHOTS')?.setFieldValue(String(1 + (i % 3)), 'NUM');
  });
  return stage.dispose;
}
