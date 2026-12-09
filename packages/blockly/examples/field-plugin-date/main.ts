// A date field with a calendar popup and a yyyy-mm-dd value
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import '@blockly/field-date'; // registers 'field_date'

Blockly.defineBlocksWithJsonArray([
  { type: 'fpdate_remind', message0: 'remind me on %1', args0: [{ type: 'field_date', name: 'DAY', date: '2026-12-24' }], previousStatement: null, nextStatement: null, colour: 330 },
]);
javascriptGenerator.forBlock['fpdate_remind'] = (b, g) => `remindOn(new Date(${g.quote_(b.getFieldValue('DAY'))}));\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Click the date to open the calendar.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fpdate_remind', x: 24, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const days = ['2026-12-24', '2027-01-01', '2027-02-14', '2027-03-08', '2027-05-01'];
  stage.demo(1200, (i) => block.setFieldValue(days[i % days.length]!, 'DAY'));
  return stage.dispose;
}
