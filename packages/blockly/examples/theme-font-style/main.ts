// fontStyle sets the font family, weight and size
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const apSerif = Blockly.Theme.defineTheme('apSerif', {
  name: 'apSerif',
  base: Blockly.Themes.Classic,
  fontStyle: { family: 'Georgia, serif', weight: 'bold', size: 13 },
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle the font theme." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apSerif }));
  Blockly.serialization.workspaces.load(program, workspace);
  const set = (serif: boolean) => workspace.setTheme(serif ? apSerif : Blockly.Themes.Classic);
  stage.toggle('Serif theme', { checked: true, onChange: set });
  stage.demo(2000, (i) => set(i % 2 === 1));

  return stage.dispose;
}
