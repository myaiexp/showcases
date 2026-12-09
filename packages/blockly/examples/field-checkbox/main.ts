// A checkbox field whose TRUE or FALSE value becomes a boolean in the code
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdchk_alarm',
    message0: 'alarm %1 repeat daily %2',
    args0: [
      { type: 'field_input', name: 'TIME', text: '07:30' },
      { type: 'field_checkbox', name: 'REPEAT', checked: true },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 340,
  },
]);
// A checkbox's value is the string 'TRUE' or 'FALSE'.
javascriptGenerator.forBlock['fdchk_alarm'] = (block) =>
  `setAlarm('${block.getFieldValue('TIME')}', { repeat: ${block.getFieldValue('REPEAT') === 'TRUE'} });\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Tick the box and watch the generated option change.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdchk_alarm', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace) + `// field value: ${block.getFieldValue('REPEAT')}`);
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1100, (i) => block.setFieldValue(i % 2 ? 'TRUE' : 'FALSE', 'REPEAT'));
  return stage.dispose;
}
