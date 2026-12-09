// A block defined as a JSON object: message, args, colour, connections, tooltip
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// The whole block is data. %1 and %2 in the message are replaced by args0, in order.
Blockly.defineBlocksWithJsonArray([
  {
    type: 'bdjson_add_ingredient',
    message0: 'add %1 g of %2 to the bowl',
    args0: [
      { type: 'field_number', name: 'GRAMS', value: 200, min: 0, max: 2000, precision: 10 },
      {
        type: 'field_dropdown',
        name: 'WHAT',
        options: [['flour', 'FLOUR'], ['sugar', 'SUGAR'], ['butter', 'BUTTER'], ['cocoa', 'COCOA']],
      },
    ],
    previousStatement: null,
    nextStatement: null,
    colour: 30,
    tooltip: 'Weigh an ingredient and tip it into the bowl.',
    helpUrl: 'https://example.com/recipes/ingredients',
  },
]);

javascriptGenerator.forBlock['bdjson_add_ingredient'] = (block) =>
  `addToBowl('${block.getFieldValue('WHAT').toLowerCase()}', ${block.getFieldValue('GRAMS')});\n`;

const recipe = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'bdjson_add_ingredient',
        x: 24,
        y: 24,
        fields: { GRAMS: 250, WHAT: 'FLOUR' },
        next: {
          block: {
            type: 'bdjson_add_ingredient',
            fields: { GRAMS: 120, WHAT: 'SUGAR' },
            next: { block: { type: 'bdjson_add_ingredient', fields: { GRAMS: 80, WHAT: 'BUTTER' } } },
          },
        },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Drag a new ingredient from the flyout and edit its amount.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox: stage.preview ? undefined : { kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'bdjson_add_ingredient' }] },
      zoom: { startScale: 0.9 },
    }),
  );
  Blockly.serialization.workspaces.load(recipe, workspace);

  const code = stage.code('JavaScript', stage.preview ? 240 : 320);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => {
    if (!e.isUiEvent) update();
  });
  update();

  // Cards: nudge the grams of each block in turn.
  stage.demo(1100, (i) => {
    const blocks = workspace.getAllBlocks(true);
    blocks[i % blocks.length]?.setFieldValue(String(100 + ((i * 70) % 400)), 'GRAMS');
  });
  return stage.dispose;
}
