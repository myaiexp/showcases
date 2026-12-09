// Events.get(type) fetches the event class so it can be swapped
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press Fire event." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const out = stage.code('Events', 280);
  const lines: string[] = [];
  const note = (text: string) => { lines.unshift(text); lines.length = Math.min(lines.length, 12); out.textContent = lines.join('\n'); };
  workspace.addChangeListener((e) => { if (!e.isUiEvent) note(JSON.stringify(e.toJson())); });
  const fire = () => {
    const block = workspace.getBlocksByType('math_number', false)[0]!;
    const BlockChange = Blockly.Events.get(Blockly.Events.BLOCK_CHANGE);
    Blockly.Events.fire(new BlockChange(block, 'field', 'NUM', 26, 27));
  };
  stage.button('Fire event', { onClick: fire });
  stage.demo(1500, fire);

  return stage.dispose;
}
