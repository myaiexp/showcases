// Output and input checks used as types, with each connection attempt logged
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  { type: 'cct_celsius', message0: '%1 °C', args0: [{ type: 'field_number', name: 'V', value: 21 }], output: 'Celsius', colour: 200 },
  { type: 'cct_fahrenheit', message0: '%1 °F', args0: [{ type: 'field_number', name: 'V', value: 70 }], output: 'Fahrenheit', colour: 20 },
  // The input only accepts outputs whose check includes 'Celsius'; its own output is 'Fahrenheit'.
  { type: 'cct_to_fahrenheit', message0: 'convert %1 to °F', args0: [{ type: 'input_value', name: 'C', check: 'Celsius' }], output: 'Fahrenheit', colour: 20 },
]);
javascriptGenerator.forBlock['cct_celsius'] = (b) => [String(b.getFieldValue('V')), Order.ATOMIC];
javascriptGenerator.forBlock['cct_fahrenheit'] = (b) => [String(b.getFieldValue('V')), Order.ATOMIC];
javascriptGenerator.forBlock['cct_to_fahrenheit'] = (b, g) => [`(${g.valueToCode(b, 'C', Order.MULTIPLICATION) || 0}) * 9 / 5 + 32`, Order.ADDITION];

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: 'cct_to_fahrenheit', x: 24, y: 24 },
      { type: 'cct_celsius', x: 24, y: 100 },
      { type: 'cct_fahrenheit', x: 24, y: 150 },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag the Celsius block into the converter: it fits. The Fahrenheit block will not.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const [conv, c, f] = workspace.getTopBlocks(true) as Blockly.BlockSvg[];
  const input = conv!.getInput('C')!.connection!;
  const out = stage.code('Checker verdicts', stage.preview ? 240 : 320);
  const lines: string[] = [];
  const attempt = (b: Blockly.BlockSvg) => {
    const ok = workspace.connectionChecker.canConnect(b.outputConnection!, input, false);
    lines.unshift(`${b.type} (${b.outputConnection!.getCheck()}) -> input (${input.getCheck()}): ${ok ? 'connects' : 'refused'}`);
    out.textContent = lines.slice(0, 8).join('\n');
    return ok;
  };
  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.blockToCode(conv!)[0] ?? '');
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1400, (i) => {
    const b = i % 2 ? f! : c!;
    if (attempt(b)) {
      b.unplug();
      input.connect(b.outputConnection!);
    }
    else b.moveBy(0, 0);
    if (i % 4 === 3) input.targetBlock()?.unplug();
  });
  return stage.dispose;
}
