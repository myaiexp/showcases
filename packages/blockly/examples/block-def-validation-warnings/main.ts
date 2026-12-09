// A range block that clamps fields, forces an odd end and warns when backwards
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'bdvw_range',
    message0: 'list of numbers from %1 up to %2',
    args0: [
      // Built-in constraints: no negatives, whole numbers, FIRST in steps of 2.
      { type: 'field_number', name: 'FIRST', value: 0, min: 0, precision: 2 },
      { type: 'field_number', name: 'LAST', value: 5, min: 0, precision: 1 },
    ],
    output: 'Array',
    style: 'list_blocks',
    extensions: ['bdvw_range_validation'],
  },
]);

Blockly.Extensions.register('bdvw_range_validation', function (this: Blockly.Block) {
  // A custom validator: LAST must be odd.
  this.getField('LAST')!.setValidator((v: number) => Math.round((v - 1) / 2) * 2 + 1);
  // Whenever anything changes, check the whole block and warn or disable it.
  this.setOnChange(function (this: Blockly.Block, event: Blockly.Events.Abstract) {
    const first = this.getFieldValue('FIRST');
    const last = this.getFieldValue('LAST');
    const valid = first < last;
    this.setWarningText(valid ? null : `The first number (${first}) must be smaller than the last number (${last}).`);
    if (!this.isInFlyout) {
      // Group the disable with the user's edit so one undo reverts both.
      const initialGroup = Blockly.Events.getGroup();
      Blockly.Events.setGroup(event.group);
      this.setDisabledReason(!valid, 'Invalid range');
      Blockly.Events.setGroup(initialGroup);
    }
  });
});
javascriptGenerator.forBlock['bdvw_range'] = (b) => {
  const out: number[] = [];
  for (let i = b.getFieldValue('FIRST'); i <= b.getFieldValue('LAST'); i++) out.push(i);
  return [`[${out.join(', ')}]`, Order.NONE];
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Make FIRST bigger than LAST: the block warns and is disabled. LAST is always odd.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'bdvw_range', x: 40, y: 80 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.blockToCode(block, true) + (block.isEnabled() ? '' : '\n// disabled: no code'));
  workspace.addChangeListener(() => update());
  update();
  const tries: [string, string][] = [['LAST', '9'], ['FIRST', '13'], ['LAST', '8'], ['FIRST', '2'], ['LAST', '4']];
  stage.demo(1500, (i) => {
    const [f, v] = tries[i % tries.length]!;
    block.setFieldValue(v, f);
    stage.say(`${f} <- ${v}: now ${block.getFieldValue('FIRST')} to ${block.getFieldValue('LAST')}`);
  });
  return stage.dispose;
}
