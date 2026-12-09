// startHats puts a cap on blocks with no connections above
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const apHats = Blockly.Theme.defineTheme('apHats', {
  name: 'apHats',
  base: Blockly.Themes.Classic,
  startHats: true,
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle hats." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apHats }));
  Blockly.serialization.workspaces.load(program, workspace);
  const set = (hats: boolean) => workspace.setTheme(hats ? apHats : Blockly.Themes.Classic);
  stage.toggle('Start hats', { checked: true, onChange: set });
  stage.demo(2000, (i) => set(i % 2 === 1));

  return stage.dispose;
}
