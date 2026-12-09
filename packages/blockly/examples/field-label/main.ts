// Static label text, plain and with an explicit CSS class
import './style.css';
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  // Text between %n tokens becomes labels automatically.
  { type: 'fdlbl_plain', message0: 'water the plants every %1 days', args0: [{ type: 'field_number', name: 'DAYS', value: 3, min: 1 }], previousStatement: null, nextStatement: null, colour: 120 },
  // An explicit field_label can carry a CSS class from style.css.
  {
    type: 'fdlbl_styled',
    message0: '%1 %2 %3',
    args0: [{ type: 'field_label', name: 'WARN', text: 'careful:', class: 'fdlbl-warn' }, { type: 'field_label', text: 'soil is wet' }, { type: 'input_dummy' }],
    previousStatement: null,
    nextStatement: null,
    colour: 120,
  },
]);
javascriptGenerator.forBlock['fdlbl_plain'] = (block) => `waterEvery(${block.getFieldValue('DAYS')});\n`;
javascriptGenerator.forBlock['fdlbl_styled'] = () => '// warning: soil is wet\n';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Labels cannot be clicked or edited.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'fdlbl_plain', x: 30, y: 30, next: { block: { type: 'fdlbl_styled' } } }] } }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1000, (i) => workspace.getTopBlocks()[0]!.setFieldValue(String(1 + (i % 6)), 'DAYS'));
  return stage.dispose;
}
