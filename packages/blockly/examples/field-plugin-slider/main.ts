// Number fields that open a slider in their editor
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import '@blockly/field-slider'; // registers 'field_slider'

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fpsl_lamp',
    message0: 'lamp brightness %1 volume %2',
    args0: [
      { type: 'field_slider', name: 'LIGHT', value: 50, min: 0, max: 100, precision: 5 },
      { type: 'field_slider', name: 'VOLUME', value: 3, min: 0, max: 10 },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 60,
  },
]);
javascriptGenerator.forBlock['fpsl_lamp'] = (b) => `lamp.set(${b.getFieldValue('LIGHT')}, ${b.getFieldValue('VOLUME')});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click a number: drag the slider in the popup.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fpsl_lamp', x: 24, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(500, (i) => {
    block.setFieldValue(String((i * 15) % 105), 'LIGHT');
    block.setFieldValue(String(i % 11), 'VOLUME');
  });
  return stage.dispose;
}
