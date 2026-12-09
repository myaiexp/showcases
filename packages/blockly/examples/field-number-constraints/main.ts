// Number fields with min, max and precision that snap typed values
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdnum_oven',
    message0: 'bake at %1 °C for %2 min, rotate every %3 min',
    args0: [
      // min / max clamp the value; precision rounds it to a multiple.
      { type: 'field_number', name: 'TEMP', value: 180, min: 100, max: 250, precision: 5 },
      { type: 'field_number', name: 'MINUTES', value: 25, min: 1, max: 120, precision: 1 },
      { type: 'field_number', name: 'ROTATE', value: 7.5, min: 0, max: 30, precision: 0.5 },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 10,
  },
]);
javascriptGenerator.forBlock['fdnum_oven'] = (b) => `bake(${b.getFieldValue('TEMP')}, ${b.getFieldValue('MINUTES')}, ${b.getFieldValue('ROTATE')});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Type 999, 7 or -3 into a field and watch it snap to the nearest legal value.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdnum_oven', x: 24, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  // Out-of-range or off-grid values are corrected as they are set.
  const attempts: [string, string][] = [['TEMP', '999'], ['TEMP', '183'], ['MINUTES', '-3'], ['ROTATE', '7.3'], ['TEMP', '200'], ['MINUTES', '40']];
  stage.demo(1200, (i) => {
    const [name, v] = attempts[i % attempts.length]!;
    block.setFieldValue(v, name);
    stage.say(`setFieldValue(${name}, ${v}) -> ${block.getFieldValue(name)}`);
  });
  return stage.dispose;
}
