// A dropdown whose options are rebuilt by a function each time it opens
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
let offset = 0; // the dropdown reads this each time it opens

Blockly.Blocks['fddyn_book_day'] = {
  init: function (this: Blockly.Block) {
    // The menu generator runs every time the dropdown is opened.
    const menu = (): [string, string][] => Array.from({ length: 4 }, (_, i) => DAYS[(offset + i) % 7]!).map((d) => [d, d]);
    this.appendDummyInput().appendField('book the meeting room on').appendField(new Blockly.FieldDropdown(menu), 'DAY');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
  },
};
javascriptGenerator.forBlock['fddyn_book_day'] = (block) => `bookRoom('${block.getFieldValue('DAY')}');\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Shift the window, then open the dropdown: its options are recomputed on each open.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fddyn_book_day', x: 24, y: 24, fields: { DAY: 'MON' } }, workspace);
  const field = block.getField('DAY') as Blockly.FieldDropdown;
  const opts = stage.code('getOptions()', stage.preview ? 220 : 280);
  const show = () => (opts.textContent = field.getOptions(false).map((o) => String(o[1])).join(' '));
  show();
  stage.button('Shift window +1 day', { onClick: () => (offset = (offset + 1) % 7, show()) });
  stage.demo(1200, () => ((offset = (offset + 1) % 7), show()));
  stage.onDispose(() => (offset = 0));
  return stage.dispose;
}
