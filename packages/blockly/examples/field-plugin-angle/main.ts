// Angle pickers in protractor and compass modes with ticks and limits
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { registerFieldAngle } from '@blockly/field-angle';

registerFieldAngle();

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fpang_turn',
    message0: 'turn the camera %1 and tilt %2 (compass %3)',
    args0: [
      { type: 'field_angle', name: 'PAN', angle: 90 }, // protractor: 0 at the right, counter-clockwise
      { type: 'field_angle', name: 'TILT', angle: 30, min: -45, max: 45, displayMin: -90, displayMax: 90, minorTick: 15, majorTick: 45, symbol: '°' },
      { type: 'field_angle', name: 'HEADING', angle: 45, mode: 'compass' }, // compass: 0 at the top, clockwise
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 200,
  },
]);
javascriptGenerator.forBlock['fpang_turn'] = (b) => `camera.aim(${b.getFieldValue('PAN')}, ${b.getFieldValue('TILT')}, ${b.getFieldValue('HEADING')});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Open each picker: the three share one field class with different modes and ranges.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fpang_turn', x: 24, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(900, (i) => {
    block.setFieldValue(String((i * 40) % 360), 'PAN');
    block.setFieldValue(String(((i * 25) % 120) - 60), 'TILT');
    block.setFieldValue(String((i * 55) % 360), 'HEADING');
  });
  return stage.dispose;
}
