// A generator that calls a helper function added once with provideFunction_
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([{ type: 'cgu_last', message0: 'last element of %1', args0: [{ type: 'input_value', name: 'LIST', check: 'Array' }], output: null, colour: 260 }]);

javascriptGenerator.forBlock['cgu_last'] = (block, generator) => {
  // The input is evaluated once, as the helper's argument, so no precedence needs protecting.
  const listCode = generator.valueToCode(block, 'LIST', Order.NONE) || '[]';
  // provideFunction_ returns the final name and adds the helper to the output a single time.
  const helper = generator.provideFunction_('list_lastElement', [`function ${generator.FUNCTION_NAME_PLACEHOLDER_}(list) {`, '  return list[list.length - 1];', '}']);
  return [`${helper}(${listCode})`, Order.FUNCTION_CALL];
};

const list = (...items: string[]) => ({ block: { type: 'lists_create_with', extraState: { itemCount: items.length }, inputs: Object.fromEntries(items.map((t, i) => [`ADD${i}`, { block: { type: 'text', fields: { TEXT: t } } }])) } });
const state = {
  blocks: {
    languageVersion: 0,
    blocks: [{ type: 'text_print', x: 24, y: 24, inputs: { TEXT: { block: { type: 'cgu_last', inputs: { LIST: list('a', 'b', 'c') } } } }, next: { block: { type: 'text_print', inputs: { TEXT: { block: { type: 'cgu_last', inputs: { LIST: list('x', 'y') } } } } } } }],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Two blocks use the helper; it is defined once at the top.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.8 : 1 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 250 : 340);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const words = ['sun', 'moon', 'star'];
  stage.demo(1300, (i) => workspace.getAllBlocks().filter((b) => b.type === 'text')[2]!.setFieldValue(words[i % 3]!, 'TEXT'));
  return stage.dispose;
}
