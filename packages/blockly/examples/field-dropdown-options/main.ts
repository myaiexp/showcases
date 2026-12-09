// A dropdown from label and key pairs with a separator line between groups
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fddo_order_food',
    message0: 'order %1 for lunch',
    args0: [
      {
        type: 'field_dropdown',
        name: 'FOOD',
        // [text shown, key stored]. The string 'separator' draws a line.
        options: [['water', 'WATER'], ['juice', 'JUICE'], 'separator', ['salad', 'SALAD'], ['soup', 'SOUP']],
      },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 20,
  },
]);
javascriptGenerator.forBlock['fddo_order_food'] = (block) => `order('${block.getFieldValue('FOOD')}');\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Open the dropdown: the separator splits drinks from meals. The code gets the key.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.1 } }));
  const first = Blockly.serialization.blocks.append({ type: 'fddo_order_food', x: 24, y: 24, next: { block: { type: 'fddo_order_food', fields: { FOOD: 'SOUP' } } } }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const text = stage.code('Field value vs text', stage.preview ? 240 : 300);
  const update = () => {
    code.textContent = javascriptGenerator.workspaceToCode(workspace);
    const f = first.getField('FOOD')!;
    text.textContent = `value: ${f.getValue()}\ntext:  ${f.getText()}`;
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1200, (i) => first.setFieldValue(['WATER', 'JUICE', 'SALAD', 'SOUP'][i % 4]!, 'FOOD'));
  return stage.dispose;
}
