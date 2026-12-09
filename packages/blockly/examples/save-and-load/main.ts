// Save and Load: workspace state to JSON and back into a second workspace
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'flyoutToolbox',
  contents: [
    { kind: 'block', type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'saved!' } } } } },
    { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 2 } } } } },
    { kind: 'block', type: 'math_arithmetic' },
  ],
};

const start = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'controls_repeat_ext',
        x: 20,
        y: 20,
        inputs: {
          TIMES: { shadow: { type: 'math_number', fields: { NUM: 4 } } },
          DO: { block: { type: 'text_print', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'hello' } } } } } },
        },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 520, hint: 'Edit the left workspace, then Save: the JSON appears, and Load builds the same blocks on the right.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: stage.preview ? undefined : toolbox }));
  Blockly.serialization.workspaces.load(start, workspace);

  // A second, read-only workspace in the side pane receives what the first one saved.
  const side = stage.aside(stage.preview ? 300 : 380);
  const copyDiv = document.createElement('div');
  copyDiv.style.height = '45%';
  copyDiv.style.flex = 'none';
  side.append(copyDiv);
  const copy = stage.own(Blockly.inject(copyDiv, { ...stage.options, readOnly: true, zoom: { startScale: 0.7 } }));
  const json = stage.code('Saved state (JSON)');

  let saved: object | null = null;
  function save() {
    // Serialize the state: every block, its fields and inputs, plus variables.
    saved = Blockly.serialization.workspaces.save(workspace);
    json.textContent = JSON.stringify(saved, null, 1);
  }
  function load() {
    // Deserialize: load replaces whatever the copy held with the saved blocks.
    if (saved) Blockly.serialization.workspaces.load(saved, copy);
  }
  save();
  load();

  if (stage.preview) {
    // Cards edit, save and load on a loop: the copy and the JSON follow.
    stage.every(1600, (i) => {
      const loop = workspace.getTopBlocks(true)[0];
      loop?.getInputTargetBlock('TIMES')?.setFieldValue(2 + (i % 5), 'NUM');
      loop?.getInputTargetBlock('DO')?.getInputTargetBlock('TEXT')?.setFieldValue(['hello', 'saved', 'loaded', 'again'][i % 4], 'TEXT');
      save();
      load();
    });
  } else {
    stage.button('Save', { onClick: save });
    stage.button('Load into the copy', { onClick: load });
    stage.button('Clear the copy', { onClick: () => copy.clear() });
  }

  return stage.dispose;
}
