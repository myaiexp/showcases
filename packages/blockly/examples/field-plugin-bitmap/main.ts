// A pixel-art field edited in a popup, with its value shown as text art
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import '@blockly/field-bitmap'; // registers 'field_bitmap'

const SMILE = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 0, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1, 0, 0, 0, 1, 0],
  [0, 0, 1, 1, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
];
const HEART = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000', '0000000'].map((r) => [...r].map(Number));

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fpbit_display',
    message0: 'show on the LED matrix %1',
    args0: [{ type: 'field_bitmap', name: 'PIXELS', value: SMILE, fieldHeight: 70, colours: { filled: '#ffd23f', empty: '#222' }, buttons: { randomize: true, clear: true } }],
    previousStatement: null,
    nextStatement: null,
    colour: 280,
  },
]);
javascriptGenerator.forBlock['fpbit_display'] = (b) => `matrix.draw(${JSON.stringify(b.getFieldValue('PIXELS'))});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Click the grid to open the pixel editor.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fpbit_display', x: 24, y: 30 }, workspace);
  const art = stage.code('As text', stage.preview ? 220 : 260);
  const update = () => {
    const v = block.getFieldValue('PIXELS') as number[][];
    art.textContent = v.map((row) => row.map((p) => (p ? '██' : '··')).join('')).join('\n');
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1400, (i) => block.getField('PIXELS')!.setValue(i % 2 ? HEART : SMILE));
  return stage.dispose;
}
