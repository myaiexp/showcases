// A label that code updates at runtime and that still saves to JSON
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  {
    type: 'fdlbs_visitor_counter',
    message0: 'visitors today: %1',
    args0: [{ type: 'field_label_serializable', name: 'COUNT', text: '0' }],
    colour: 170,
  },
]);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'The label is set by code; the saved state on the right includes it.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  const block = Blockly.serialization.blocks.append({ type: 'fdlbs_visitor_counter', x: 30, y: 30 }, workspace);
  const state = stage.code('Saved workspace', stage.preview ? 240 : 320);
  const show = () => (state.textContent = JSON.stringify(Blockly.serialization.workspaces.save(workspace), null, 1));
  workspace.addChangeListener((e) => !e.isUiEvent && show());
  show();
  let n = 0;
  stage.demo(700, () => block.setFieldValue(String(++n), 'COUNT'));
  return stage.dispose;
}
