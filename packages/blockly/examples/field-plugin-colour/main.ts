// A colour field with a custom palette of six titled swatches
import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

import { registerFieldColour } from '@blockly/field-colour';

registerFieldColour(); // installs 'field_colour' in the field registry, once per page

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fpcol_paint',
    message0: 'paint the shed %1',
    args0: [
      {
        type: 'field_colour',
        name: 'COLOUR',
        colour: '#ff4040',
        colourOptions: ['#ff4040', '#ff8080', '#ffc0c0', '#4040ff', '#8080ff', '#c0c0ff'],
        colourTitles: ['dark pink', 'pink', 'light pink', 'dark blue', 'blue', 'light blue'],
        columns: 3,
      },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 20,
  },
]);
javascriptGenerator.forBlock['fpcol_paint'] = (b, g) => `paintShed(${g.quote_(b.getFieldValue('COLOUR'))});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Click the swatch to open the palette.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fpcol_paint', x: 30, y: 30 }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  const colours = ['#ff4040', '#ff8080', '#ffc0c0', '#4040ff', '#8080ff', '#c0c0ff'];
  stage.demo(1000, (i) => block.setFieldValue(colours[i % colours.length]!, 'COLOUR'));
  return stage.dispose;
}
