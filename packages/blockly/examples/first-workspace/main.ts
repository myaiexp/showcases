// Your First Workspace: inject Blockly into a div with a two-block toolbox
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A flyout toolbox: one set of blocks, always on show. The loop arrives with a shadow
// number block already plugged into its TIMES input.
const toolbox = {
  kind: 'flyoutToolbox',
  contents: [
    {
      kind: 'block',
      type: 'controls_repeat_ext',
      inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } } },
    },
    { kind: 'block', type: 'text' },
  ],
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 420, hint: 'Drag a block from the toolbox onto the workspace, then drop the text block into the loop.' });

  // Injection creates the whole editor inside the div. The toolbox is the only option set here.
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));

  if (stage.preview) {
    // Cards build what a reader would: a loop dragged out, then a text block dropped inside.
    const steps = [
      {},
      { blocks: { languageVersion: 0, blocks: [{ type: 'controls_repeat_ext', x: 30, y: 30, inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } } } }] } },
      {
        blocks: {
          languageVersion: 0,
          blocks: [
            {
              type: 'controls_repeat_ext',
              x: 30,
              y: 30,
              inputs: {
                TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } },
                DO: { block: { type: 'text_print', inputs: { TEXT: { block: { type: 'text', fields: { TEXT: 'Hello!' } } } } } },
              },
            },
          ],
        },
      },
    ];
    stage.every(1500, (i) => Blockly.serialization.workspaces.load(steps[i % steps.length]!, workspace));
  } else {
    workspace.addChangeListener((e) => {
      if (e.type === Blockly.Events.BLOCK_CREATE) stage.say(`${workspace.getAllBlocks(false).length} blocks on the workspace`);
    });
  }

  return stage.dispose;
}
