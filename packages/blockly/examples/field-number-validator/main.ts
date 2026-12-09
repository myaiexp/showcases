// A number field validator that rounds up to an even number and updates a label
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdnv_seats',
    message0: 'book %1 seats (%2 pairs)',
    args0: [{ type: 'field_number', name: 'SEATS', value: 4, min: 0, max: 20 }, { type: 'field_label_serializable', name: 'PAIRS', text: '2' }],
    previousStatement: null,
    nextStatement: null,
    colour: 280,
    extensions: ['fdnv_even_seats'],
  },
]);
// JSON blocks cannot take a validator directly, so an extension attaches it.
Blockly.Extensions.register('fdnv_even_seats', function (this: Blockly.Block) {
  this.getField('SEATS')!.setValidator((value: number) => {
    const even = Math.ceil(value / 2) * 2; // returning a number replaces the new value
    this.setFieldValue(String(even / 2), 'PAIRS');
    return even;
  });
});
javascriptGenerator.forBlock['fdnv_seats'] = (b) => `bookSeats(${b.getFieldValue('SEATS')});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Enter an odd number: the validator bumps it to the next even one.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdnv_seats', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1200, (i) => {
    const asked = [3, 7, 10, 13, 1][i % 5]!;
    block.setFieldValue(String(asked), 'SEATS');
    stage.say(`asked for ${asked}, got ${block.getFieldValue('SEATS')}`);
  });
  return stage.dispose;
}
