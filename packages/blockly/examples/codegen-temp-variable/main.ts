// A generator that caches its input in a temporary variable to evaluate it once
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([{ type: 'cgt_print_last', message0: 'print last item of %1', args0: [{ type: 'input_value', name: 'LIST', check: 'Array' }], previousStatement: null, nextStatement: null, colour: 260 }]);

javascriptGenerator.forBlock['cgt_print_last'] = (block, generator) => {
  const listCode = generator.valueToCode(block, 'LIST', Order.MEMBER) || '[]';
  // A plain variable name can be repeated safely.
  if (/^\w+$/.test(listCode)) return `print(${listCode}[${listCode}.length - 1]);\n`;
  // Anything else (a call, say) must run once: cache it in a temp name that cannot clash.
  const temp = generator.nameDB_!.getDistinctName('temp_list', Blockly.Names.NameType.VARIABLE);
  return `var ${temp} = ${listCode};\nprint(${temp}[${temp}.length - 1]);\n`;
};

const state = {
  variables: [{ name: 'shopping', id: 'cgt-v' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: 'cgt_print_last', x: 24, y: 24, inputs: { LIST: { block: { type: 'variables_get', fields: { VAR: { id: 'cgt-v' } } } } }, next: { block: { type: 'cgt_print_last', inputs: { LIST: { block: { type: 'lists_create_with', extraState: { itemCount: 3 }, inputs: { ADD0: { block: { type: 'text', fields: { TEXT: 'tea' } } }, ADD1: { block: { type: 'text', fields: { TEXT: 'jam' } } }, ADD2: { block: { type: 'text', fields: { TEXT: 'rice' } } } } } } } } } },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'The variable is used twice as is; the list literal goes through temp_list.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 250 : 340);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const words = ['tea', 'cocoa', 'milk', 'honey'];
  stage.demo(1300, (i) => workspace.getAllBlocks().filter((b) => b.type === 'text')[0]!.setFieldValue(words[i % 4]!, 'TEXT'));
  return stage.dispose;
}
