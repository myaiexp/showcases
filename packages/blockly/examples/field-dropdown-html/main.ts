// A dropdown whose options are DOM elements, added through an extension
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

function swatch(name: string, colour: string): HTMLElement {
  const div = document.createElement('div');
  div.style.cssText = 'width:90px;text-align:center';
  div.title = name; // shown on the block once selected
  const box = document.createElement('div');
  box.style.cssText = `height:18px;border-radius:4px;background:${colour}`;
  const label = document.createElement('p');
  label.style.margin = '3px';
  label.textContent = name;
  div.append(box, label);
  return div;
}

// HTML options go in through an extension, because JSON options are plain text and images.
Blockly.Extensions.register('fdhtml_paint_options', function (this: Blockly.Block) {
  (this.getField('PAINT') as Blockly.FieldDropdown).setOptions([
    [swatch('Sea', '#1d7fa8'), 'SEA'],
    [swatch('Moss', '#5b8c3a'), 'MOSS'],
    [swatch('Brick', '#a8442f'), 'BRICK'],
  ]);
});
Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdhtml_paint_wall',
    message0: 'paint the wall %1',
    args0: [{ type: 'field_dropdown', name: 'PAINT', options: [['placeholder', 'X']] }],
    previousStatement: null,
    nextStatement: null,
    colour: 15,
    extensions: ['fdhtml_paint_options'],
  },
]);
javascriptGenerator.forBlock['fdhtml_paint_wall'] = (block) => `paintWall('${block.getFieldValue('PAINT').toLowerCase()}');\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Open the dropdown: every option is a small piece of HTML.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdhtml_paint_wall', x: 30, y: 30, fields: { PAINT: 'SEA' } }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1200, (i) => block.setFieldValue(['SEA', 'MOSS', 'BRICK'][i % 3]!, 'PAINT'));
  return stage.dispose;
}
