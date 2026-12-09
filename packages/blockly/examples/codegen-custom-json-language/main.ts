// A custom JSON language generator with its own block generators and scrub_
import * as Blockly from 'blockly';
import { Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A language generator is just an instance. It has no block generators until we add them.
const jsonGenerator = new Blockly.CodeGenerator('JSON');

Blockly.defineBlocksWithJsonArray([
  { type: 'cgj_member', message0: '%1 %2', args0: [{ type: 'field_input', name: 'NAME', text: 'name' }, { type: 'input_value', name: 'VALUE' }], previousStatement: null, nextStatement: null, colour: 230 },
  { type: 'cgj_object', message0: '{ %1 %2 }', args0: [{ type: 'input_dummy' }, { type: 'input_statement', name: 'MEMBERS', check: null }], output: null, colour: 20 },
]);

// Value blocks return [code, Order]; JSON never needs parentheses, so ATOMIC everywhere.
jsonGenerator.forBlock['text'] = (b) => [JSON.stringify(b.getFieldValue('TEXT')), Order.ATOMIC];
jsonGenerator.forBlock['math_number'] = (b) => [String(b.getFieldValue('NUM')), Order.ATOMIC];
jsonGenerator.forBlock['logic_boolean'] = (b) => [b.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false', Order.ATOMIC];
jsonGenerator.forBlock['logic_null'] = () => ['null', Order.ATOMIC];
// A member is a statement block: it returns a plain string.
jsonGenerator.forBlock['cgj_member'] = (b, g) => `${JSON.stringify(b.getFieldValue('NAME'))}: ${g.valueToCode(b, 'VALUE', Order.ATOMIC) || 'null'}`;
jsonGenerator.forBlock['cgj_object'] = (b, g) => [`{\n${g.statementToCode(b, 'MEMBERS')}\n}`, Order.ATOMIC];
jsonGenerator.forBlock['lists_create_with'] = (block, g) => {
  const b = block as Blockly.Block & { itemCount_: number };
  const items = Array.from({ length: b.itemCount_ }, (_, i) => g.valueToCode(b, `ADD${i}`, Order.ATOMIC) || 'null');
  return [`[\n${g.prefixLines(items.join(',\n'), g.INDENT)}\n]`, Order.ATOMIC];
};
// scrub_ runs after every block: here it chains the next member with a comma.
jsonGenerator.scrub_ = (block, code, thisOnly) => {
  const next = block.nextConnection?.targetBlock();
  return next && !thisOnly ? `${code},\n${jsonGenerator.blockToCode(next)}` : code;
};

const field = (name: string, value: object, next?: object) => ({ type: 'cgj_member', fields: { NAME: name }, inputs: { VALUE: value }, next: next ? { block: next } : undefined });
const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'cgj_object',
        x: 24,
        y: 24,
        inputs: {
          MEMBERS: {
            block: field('city', { block: { type: 'text', fields: { TEXT: 'Turku' } } }, field('population', { block: { type: 'math_number', fields: { NUM: 195000 } } }, field('harbour', { block: { type: 'logic_boolean', fields: { BOOL: 'TRUE' } } }, field('sights', { block: { type: 'lists_create_with', extraState: { itemCount: 2 }, inputs: { ADD0: { block: { type: 'text', fields: { TEXT: 'castle' } } }, ADD1: { block: { type: 'text', fields: { TEXT: 'cathedral' } } } } } })))),
          },
        },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 460, hint: 'Edit the members: the generator is our own JSON language, not JavaScript.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: stage.preview ? 0.7 : 0.9 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JSON', stage.preview ? 240 : 300);
  const update = () => (code.textContent = jsonGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const names = ['Turku', 'Porvoo', 'Rauma', 'Hanko'];
  stage.demo(1400, (i) => workspace.getAllBlocks().filter((b) => b.type === 'text')[0]!.setFieldValue(names[i % 4]!, 'TEXT'));
  return stage.dispose;
}
