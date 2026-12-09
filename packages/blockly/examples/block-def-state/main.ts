// Locking blocks with setDeletable, setMovable, setEditable and attaching data
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'bdst_scene_light',
    message0: 'scene %1 light %2 %',
    args0: [{ type: 'field_input', name: 'SCENE', text: 'movie night' }, { type: 'field_number', name: 'LEVEL', value: 30, min: 0, max: 100 }],
    colour: 240,
  },
]);

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: 'bdst_scene_light', x: 24, y: 24, deletable: false, data: 'scene-001', fields: { SCENE: 'locked scene', LEVEL: 20 } },
      { type: 'bdst_scene_light', x: 24, y: 100, data: 'scene-002', fields: { SCENE: 'free scene', LEVEL: 60 } },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The first block cannot be deleted. Use the controls to lock the second one.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 0.9 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const free = workspace.getTopBlocks(true)[1]!;
  const json = stage.code('Saved JSON of the second block', stage.preview ? 240 : 340);
  const show = () => (json.textContent = JSON.stringify(Blockly.serialization.blocks.save(free), null, 1));
  workspace.addChangeListener((e) => !e.isUiEvent && show());
  show();

  stage.toggle('Movable', { checked: true, onChange: (v) => (free.setMovable(v), show()) });
  stage.toggle('Editable', { checked: true, onChange: (v) => (free.setEditable(v), show()) });
  stage.toggle('Deletable', { checked: true, onChange: (v) => (free.setDeletable(v), show()) });
  stage.button('Change data', { onClick: () => ((free.data = `scene-${Math.floor(Math.random() * 900 + 100)}`), show()) });

  // Cards: flip the second block's flags in turn and nudge it, so the saved JSON changes.
  stage.demo(1300, (i) => {
    free.setDeletable(i % 3 !== 0);
    free.setEditable(i % 3 !== 1);
    free.data = `scene-00${(i % 4) + 2}`;
    free.setMovable(true);
    free.moveBy(i % 2 ? 20 : -20, 0);
    show();
  });
  return stage.dispose;
}
