// Making new block types from an existing definition instead of editing it
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The original: a block whose JSON we keep around.
const lightJson = {
  type: 'bdmod_light',
  message0: 'turn light %1',
  args0: [{ type: 'field_dropdown', name: 'STATE', options: [['on', 'ON'], ['off', 'OFF']] }],
  previousStatement: null,
  nextStatement: null,
  colour: 60,
};
Blockly.Blocks['bdmod_light'] = { init: function (this: Blockly.Block) { this.jsonInit(lightJson); } };

// 1. Copy the JSON, give it a new type and overwrite single keys.
Blockly.Blocks['bdmod_light_red'] = {
  init: function (this: Blockly.Block) {
    this.jsonInit({ ...lightJson, type: 'bdmod_light_red', colour: 0, message0: 'turn ALARM light %1' });
  },
};

// 2. Wrap the original init and change its result afterwards.
const originalInit = Blockly.Blocks['bdmod_light'].init as (this: Blockly.Block) => void;
Blockly.Blocks['bdmod_light_dim'] = {
  init: function (this: Blockly.Block) {
    originalInit.call(this);
    this.setColour(230);
    this.appendValueInput('LEVEL').setCheck('Number').appendField('dimmed to');
    this.setInputsInline(true);
  },
};

for (const type of ['bdmod_light', 'bdmod_light_red', 'bdmod_light_dim']) {
  javascriptGenerator.forBlock[type] = (block, gen) => {
    const level = block.getInput('LEVEL') ? `, ${gen.valueToCode(block, 'LEVEL', Order.NONE) || 100}` : '';
    return `light.${block.getFieldValue('STATE').toLowerCase()}('${type.replace('bdmod_', '')}'${level});\n`;
  };
}

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'bdmod_light',
        x: 24,
        y: 24,
        next: {
          block: {
            type: 'bdmod_light_red',
            fields: { STATE: 'OFF' },
            next: { block: { type: 'bdmod_light_dim', inputs: { LEVEL: { shadow: { type: 'math_number', fields: { NUM: 40 } } } } } },
          },
        },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Three block types, one definition: the second and third are derived from the first.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1300, (i) => workspace.getAllBlocks(true).filter((b) => b.getField('STATE')).forEach((b, j) => b.setFieldValue((i + j) % 2 ? 'ON' : 'OFF', 'STATE')));
  return stage.dispose;
}
