// takeEphemeralFocus lets your own widget own the keyboard
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press Take focus, type, then Return focus." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const side = stage.aside(240);
  const input = document.createElement('input');
  input.placeholder = 'type here: keys like T or M stay yours';
  input.style.cssText = 'padding:6px;border-radius:6px;border:1px solid #444;background:#0d0f14;color:#eee';
  side.append(input);
  let giveBack: (() => void) | null = null;
  const take = () => { if (!giveBack && !Blockly.getFocusManager().ephemeralFocusTaken()) { giveBack = Blockly.getFocusManager().takeEphemeralFocus(input); input.focus(); } report(); };
  const give = () => { giveBack?.(); giveBack = null; report(); };
  const report = () => stage.say(`ephemeral focus taken: ${Blockly.getFocusManager().ephemeralFocusTaken()}`);
  stage.onDispose(give);
  stage.button('Take focus', { onClick: take });
  stage.button('Return focus', { onClick: give });
  report();
  stage.demo(1500, (i) => (i % 2 ? give() : take()));

  return stage.dispose;
}
