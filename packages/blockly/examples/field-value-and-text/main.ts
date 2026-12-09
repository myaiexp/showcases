// One block read as field value, displayed text and serialized JSON
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdvt_light_scene',
    message0: 'scene %1 dimmer %2 night mode %3',
    args0: [
      { type: 'field_dropdown', name: 'SCENE', options: [['Movie night', 'MOVIE'], ['Reading nook', 'READ'], ['Dinner party', 'DINNER']] },
      { type: 'field_number', name: 'DIM', value: 40, min: 0, max: 100 },
      { type: 'field_checkbox', name: 'NIGHT', checked: false },
    ],
    colour: 45,
  },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Value is what code and saves use; text is what the block shows.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdvt_light_scene', x: 24, y: 30 }, workspace);
  const table = stage.code('value  /  text', stage.preview ? 250 : 340);
  const json = stage.code('serialized', stage.preview ? 250 : 340);
  const update = () => {
    table.textContent = ['SCENE', 'DIM', 'NIGHT'].map((n) => `${n.padEnd(6)} ${JSON.stringify(block.getFieldValue(n)).padEnd(9)} / ${JSON.stringify(block.getField(n)!.getText())}`).join('\n');
    json.textContent = JSON.stringify(Blockly.serialization.blocks.save(block)?.fields);
  };
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1300, (i) => {
    block.setFieldValue(['MOVIE', 'READ', 'DINNER'][i % 3]!, 'SCENE');
    block.setFieldValue(String(10 + ((i * 25) % 90)), 'DIM');
    block.setFieldValue(i % 2 ? 'TRUE' : 'FALSE', 'NIGHT');
  });
  return stage.dispose;
}
