// A listener that logs each field edit as a BlockChange event
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdev_heating',
    message0: 'heating %1 target %2 °C mode %3',
    args0: [
      { type: 'field_checkbox', name: 'ON', checked: true },
      { type: 'field_number', name: 'TARGET', value: 20, min: 5, max: 30 },
      { type: 'field_dropdown', name: 'MODE', options: [['auto', 'AUTO'], ['boost', 'BOOST']] },
    ],
    colour: 0,
  },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Edit any field: the event log lists the change.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdev_heating', x: 24, y: 30 }, workspace);
  const out = stage.code('BlockChange events', stage.preview ? 250 : 340);
  const lines: string[] = [];
  workspace.addChangeListener((e) => {
    if (e.type !== Blockly.Events.BLOCK_CHANGE) return;
    const c = e as Blockly.Events.BlockChange;
    if (c.element !== 'field') return;
    lines.unshift(`${c.name}: ${JSON.stringify(c.oldValue)} -> ${JSON.stringify(c.newValue)}`);
    out.textContent = lines.slice(0, 10).join('\n');
    stage.log(lines[0]!);
  });
  stage.demo(1200, (i) => {
    block.setFieldValue(String(18 + ((i * 2) % 9)), 'TARGET');
    if (i % 2) block.setFieldValue(i % 4 === 1 ? 'BOOST' : 'AUTO', 'MODE');
    if (i % 3 === 2) block.setFieldValue(block.getFieldValue('ON') === 'TRUE' ? 'FALSE' : 'TRUE', 'ON');
  });
  return stage.dispose;
}
