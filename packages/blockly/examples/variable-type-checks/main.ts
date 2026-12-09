// Number and String variables whose setters only accept matching values
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const field = (type: string) => ({ type: 'field_variable', name: 'VAR', variable: type === 'Number' ? 'count' : 'label', variableTypes: [type], defaultType: type });
Blockly.defineBlocksWithJsonArray(
  ['Number', 'String'].flatMap((T) => [
    { type: `vtc_set_${T.toLowerCase()}`, message0: 'set %1 to %2', args0: [field(T), { type: 'input_value', name: 'VALUE', check: T }], previousStatement: null, nextStatement: null, colour: T === 'Number' ? 230 : 160 },
    { type: `vtc_get_${T.toLowerCase()}`, message0: '%1', args0: [field(T)], output: T, colour: T === 'Number' ? 230 : 160 },
  ]),
);
for (const T of ['number', 'string']) {
  javascriptGenerator.forBlock[`vtc_get_${T}`] = (b, g) => [g.getVariableName(b.getFieldValue('VAR')), Order.ATOMIC];
  javascriptGenerator.forBlock[`vtc_set_${T}`] = (b, g) => `${g.getVariableName(b.getFieldValue('VAR'))} = ${g.valueToCode(b, 'VALUE', Order.ASSIGNMENT) || '0'};\n`;
}

const state = {
  variables: [{ name: 'count', id: 'c1', type: 'Number' }, { name: 'label', id: 's1', type: 'String' }],
  blocks: { languageVersion: 0, blocks: [{ type: 'vtc_set_number', x: 20, y: 20, fields: { VAR: { id: 'c1' } } }, { type: 'vtc_set_string', x: 20, y: 80, fields: { VAR: { id: 's1' } } }, { type: 'vtc_get_number', x: 260, y: 20, fields: { VAR: { id: 'c1' } } }, { type: 'vtc_get_string', x: 260, y: 80, fields: { VAR: { id: 's1' } } }] },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Drag a getter into either setter: only the matching type connects.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const get = (t: string) => workspace.getAllBlocks().find((b) => b.type === t)! as Blockly.BlockSvg;
  const log = stage.code('Attempts', stage.preview ? 230 : 300);
  const lines: string[] = [];
  const pairs: [string, string][] = [['vtc_get_number', 'vtc_set_number'], ['vtc_get_string', 'vtc_set_number'], ['vtc_get_string', 'vtc_set_string'], ['vtc_get_number', 'vtc_set_string']];
  stage.demo(1300, (i) => {
    const [g, s] = pairs[i % 4]!;
    const conn = get(s!).getInput('VALUE')!.connection!;
    const ok = workspace.connectionChecker.canConnect(get(g!).outputConnection!, conn, false);
    conn.targetBlock()?.unplug();
    if (ok) {
      get(g!).unplug();
      conn.connect(get(g!).outputConnection!);
    }
    lines.unshift(`${g!.slice(4)} into ${s!.slice(4)}: ${ok ? 'connects' : 'refused'}`);
    log.textContent = lines.slice(0, 7).join('\n');
  });
  return stage.dispose;
}
