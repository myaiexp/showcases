// readOnly and setIsReadOnly lock the editor
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle read-only, then try to drag or edit a field." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const apply = (readOnly: boolean) => {
    workspace.setIsReadOnly(readOnly);
    stage.say(workspace.isReadOnly() ? 'Read-only: blocks cannot be edited' : 'Editable');
  };
  stage.toggle('Read-only', { checked: false, onChange: apply });
  stage.demo(2200, (i) => apply(i % 2 === 0));

  return stage.dispose;
}
