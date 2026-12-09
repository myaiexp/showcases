// workspace.updateToolbox replaces the available blocks
import * as Blockly from 'blockly';
import { program, toolbox, flyout } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Pick a level and open the Logic category." });
  const beginner: Blockly.utils.toolbox.ToolboxInfo = { kind: 'categoryToolbox', contents: [
    { kind: 'category', name: 'Basics', categorystyle: 'logic_category', contents: [{ kind: 'block', type: 'controls_if' }, { kind: 'block', type: 'text_print' }] }] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: beginner }));
  Blockly.serialization.workspaces.load(program, workspace);
  const levels = { Beginner: beginner, Advanced: toolbox } as const;
  const pick = (level: keyof typeof levels) => {
    workspace.updateToolbox(levels[level]);
    stage.say(`${level}: ${workspace.getToolbox()!.getToolboxItems().length} categories`);
  };
  stage.select('Level', { options: [{ label: 'Beginner', value: 'Beginner' as const }, { label: 'Advanced', value: 'Advanced' as const }], value: 'Beginner', onChange: pick });
  stage.demo(2000, (i) => pick(i % 2 ? 'Beginner' : 'Advanced'));

  return stage.dispose;
}
