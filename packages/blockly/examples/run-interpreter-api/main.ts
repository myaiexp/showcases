// Generated code run in a JS-Interpreter sandbox with a smart-home API
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import Interpreter from 'js-interpreter';

Blockly.defineBlocksWithJsonArray([
  { type: 'rapi_light', message0: 'turn %1 light %2', args0: [{ type: 'field_dropdown', name: 'ROOM', options: [['kitchen', 'kitchen'], ['hall', 'hall'], ['study', 'study']] }, { type: 'field_dropdown', name: 'ON', options: [['on', 'true'], ['off', 'false']] }], previousStatement: null, nextStatement: null, colour: 50 },
  { type: 'rapi_heat', message0: 'set heating to %1 °C', args0: [{ type: 'input_value', name: 'T', check: 'Number' }], previousStatement: null, nextStatement: null, colour: 10 },
]);
javascriptGenerator.forBlock['rapi_light'] = (b) => `light('${b.getFieldValue('ROOM')}', ${b.getFieldValue('ON')});\n`;
javascriptGenerator.forBlock['rapi_heat'] = (b, g) => `heat(${g.valueToCode(b, 'T', Order.NONE) || 20});\n`;

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const state = {
  blocks: { languageVersion: 0, blocks: [{ type: 'rapi_light', x: 24, y: 24, fields: { ROOM: 'hall', ON: 'true' }, next: { block: { type: 'rapi_heat', inputs: { T: num(21) }, next: { block: { type: 'rapi_light', fields: { ROOM: 'kitchen', ON: 'true' }, next: { block: { type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'Welcome home' } } } } } } } } } } }] },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Run executes the program in the sandbox; only light(), heat() and alert() reach this panel.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const panel = stage.code('Home panel', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();

  function run() {
    const lines: string[] = [];
    const interpreter = new Interpreter(javascriptGenerator.workspaceToCode(workspace), (it, globalObject) => {
      // Everything the sandboxed program can touch is added here, one function at a time.
      it.setProperty(globalObject, 'light', it.createNativeFunction((room: string, on: boolean) => lines.push(`${room} light ${on ? 'ON' : 'off'}`)));
      it.setProperty(globalObject, 'heat', it.createNativeFunction((t: number) => lines.push(`heating target ${t} °C`)));
      it.setProperty(globalObject, 'alert', it.createNativeFunction((text: string) => lines.push(`says: ${text}`)));
    });
    interpreter.REGEXP_MODE = 1;
    interpreter.run();
    panel.textContent = lines.join('\n') || '(nothing happened)';
  }
  stage.button('Run', { onClick: run });
  run();
  stage.demo(1600, (i) => {
    workspace.getAllBlocks().find((b) => b.type === 'rapi_heat')!.getInputTargetBlock('T')!.setFieldValue(String(18 + (i % 6)), 'NUM');
    run();
  });
  return stage.dispose;
}
