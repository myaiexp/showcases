// A dropdown with image options drawn from inline SVG data
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NS = 'http://www.w3.org/2000/svg';
/** A flag-like SVG as a data URI, so the example needs no image files. */
const flag = (a: string, b: string, c: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="${NS}" width="50" height="30"><rect width="50" height="10" fill="${a}"/><rect y="10" width="50" height="10" fill="${b}"/><rect y="20" width="50" height="10" fill="${c}"/></svg>`)}`;
const img = (src: string, alt: string) => ({ src, width: 50, height: 30, alt });

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdimg_ship_to',
    message0: 'ship parcel under flag %1',
    args0: [
      {
        type: 'field_dropdown',
        name: 'FLAG',
        options: [
          ['none', 'NONE'],
          [img(flag('#d52b1e', '#fff', '#0039a6'), 'Tricolour A'), 'A'],
          [img(flag('#009246', '#fff', '#ce2b37'), 'Tricolour B'), 'B'],
          [img(flag('#000', '#dd0000', '#ffce00'), 'Tricolour C'), 'C'],
        ],
      },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 210,
  },
]);
javascriptGenerator.forBlock['fdimg_ship_to'] = (block) => `ship(${JSON.stringify(block.getFieldValue('FLAG'))});\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Open the dropdown to pick an image; alt text is what a collapsed block shows.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdimg_ship_to', x: 30, y: 30, fields: { FLAG: 'A' } }, workspace);
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace) + `// text: ${block.getField('FLAG')!.getText()}`);
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1100, (i) => block.setFieldValue(['NONE', 'A', 'B', 'C'][i % 4]!, 'FLAG'));
  return stage.dispose;
}
