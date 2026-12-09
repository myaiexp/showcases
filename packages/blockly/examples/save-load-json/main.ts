// serialization.workspaces.save and load round-trip the editor
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Edit blocks, press Save, then Clear and Load." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const json = stage.code('Saved JSON', 320);
  let saved = Blockly.serialization.workspaces.save(workspace);
  json.textContent = JSON.stringify(saved, null, 1);
  stage.button('Save', { onClick: () => { saved = Blockly.serialization.workspaces.save(workspace); json.textContent = JSON.stringify(saved, null, 1); } });
  stage.button('Clear', { onClick: () => workspace.clear() });
  stage.button('Load', { onClick: () => Blockly.serialization.workspaces.load(saved, workspace) });
  stage.demo(1800, (i) => {
    if (i % 2 === 0) workspace.clear();
    else Blockly.serialization.workspaces.load(saved, workspace);
  });

  return stage.dispose;
}
