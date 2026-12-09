// The rtl option mirrors the editor for Arabic or Hebrew
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle right-to-left and compare the layouts." });
  let workspace = build(true);
  function build(rtl: boolean) {
    const ws = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, rtl, trashcan: true }));
    Blockly.serialization.workspaces.load(program, ws);
    stage.say(rtl ? 'rtl: true' : 'rtl: false');
    return ws;
  }
  const choose = (rtl: boolean) => {
    stage.drop(workspace);
    workspace = build(rtl);
  };
  stage.toggle('Right-to-left', { checked: true, onChange: choose });
  stage.demo(2200, () => choose(!workspace.RTL));

  return stage.dispose;
}
