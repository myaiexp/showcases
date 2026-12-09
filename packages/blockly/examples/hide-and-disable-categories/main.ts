// setDisabled, hide and show on toolbox categories
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Use the buttons to disable or hide the Loops category." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const loops = () => workspace.getToolbox()!.getToolboxItems()[1] as Blockly.ToolboxCategory;
  const set = (mode: 'normal' | 'disabled' | 'hidden') => {
    loops().setDisabled(mode === 'disabled');
    if (mode === 'hidden') loops().hide();
    else loops().show();
    stage.say(`Loops: ${mode}`);
  };
  stage.button('Disable', { onClick: () => set('disabled') });
  stage.button('Hide', { onClick: () => set('hidden') });
  stage.button('Restore', { onClick: () => set('normal') });
  const modes = ['disabled', 'hidden', 'normal'] as const;
  stage.demo(1500, (i) => set(modes[i % 3]!));

  return stage.dispose;
}
