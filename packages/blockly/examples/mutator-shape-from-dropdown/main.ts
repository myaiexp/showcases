// A block whose inputs follow a dropdown through a validator, with no mutator
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'msd_alarm_rule',
    message0: 'when %1',
    args0: [{ type: 'field_dropdown', name: 'KIND', options: [['door opens', 'DOOR'], ['temperature above', 'TEMP'], ['motion between', 'MOTION']] }],
    previousStatement: null,
    nextStatement: null,
    colour: 0,
    extensions: ['msd_reshape'],
  },
]);
// The shape follows the dropdown, which is serialized anyway, so no mutator is needed.
Blockly.Extensions.register('msd_reshape', function (this: Blockly.Block) {
  const reshape = (kind: string) => {
    for (const name of ['A', 'B']) if (this.getInput(name)) this.removeInput(name);
    const count = kind === 'DOOR' ? 0 : kind === 'TEMP' ? 1 : 2;
    if (count >= 1) this.appendValueInput('A').setCheck('Number');
    if (count === 2) this.appendValueInput('B').setCheck('Number').appendField('and');
    this.setInputsInline(true);
  };
  this.getField('KIND')!.setValidator((kind: string) => void reshape(kind));
  reshape(this.getFieldValue('KIND'));
});
javascriptGenerator.forBlock['msd_alarm_rule'] = (b, g) =>
  `rule('${b.getFieldValue('KIND').toLowerCase()}'${['A', 'B'].map((n) => (b.getInput(n) ? g.valueToCode(b, n, Order.NONE) : '')).filter(Boolean).map((v) => ', ' + v).join('')});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Pick another trigger: the block grows or shrinks, and nothing extra is saved.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'msd_alarm_rule', x: 24, y: 30, fields: { KIND: 'TEMP' } }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const json = stage.code('Saved block (no extraState)', stage.preview ? 220 : 280);
  const update = () => {
    code.textContent = javascriptGenerator.workspaceToCode(workspace);
    json.textContent = JSON.stringify(Blockly.serialization.blocks.save(block), null, 1);
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1400, (i) => block.setFieldValue(['DOOR', 'TEMP', 'MOTION'][i % 3]!, 'KIND'));
  return stage.dispose;
}
