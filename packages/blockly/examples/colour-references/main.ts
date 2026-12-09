// A shared colour constant read through a %{BKY_} token
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A new, example-prefixed message key: every block that points at it follows one value.
Blockly.Msg['APREF_ROOM_HUE'] = '300';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press the button to change the shared constant." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  Blockly.serialization.workspaces.load(program, workspace);
  const paint = () => workspace.getTopBlocks(true).forEach((b) => b.setColour('%{BKY_APREF_ROOM_HUE}'));
  paint();
  const next = () => {
    Blockly.Msg['APREF_ROOM_HUE'] = String((Number(Blockly.Msg['APREF_ROOM_HUE']) + 70) % 360);
    paint();
    stage.say(`APREF_ROOM_HUE = ${Blockly.Msg['APREF_ROOM_HUE']}`);
  };
  stage.button('Change the constant', { onClick: next });
  stage.demo(1300, next);

  return stage.dispose;
}
