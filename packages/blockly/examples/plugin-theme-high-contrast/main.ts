// High contrast theme from @blockly/theme-highcontrast
import * as Blockly from 'blockly';
import Theme from '@blockly/theme-highcontrast';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle between the theme and the classic colours." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: Theme }));
  Blockly.serialization.workspaces.load(program, workspace);
  const set = (on: boolean) => { workspace.setTheme(on ? Theme : Blockly.Themes.Classic); stage.say(on ? 'High contrast' : 'Classic'); };
  stage.toggle('High contrast theme', { checked: true, onChange: set });
  const tb = workspace.getToolbox()!;
  stage.demo(1700, (i) => { if (i % 2 === 0) set(i % 4 === 0); tb.setSelectedItem(tb.getToolboxItems()[i % 6] ?? null); });

  return stage.dispose;
}
