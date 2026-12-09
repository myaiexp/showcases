// A block style with hat: cap marks just that kind of block
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const apEvent = Blockly.Theme.defineTheme('apEvent', {
  name: 'apEvent',
  base: Blockly.Themes.Classic,
  blockStyles: {
    loop_blocks: { colourPrimary: '#e65100', colourSecondary: '#ffb74d', colourTertiary: '#ffe0b2', hat: 'cap' },
  },
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Look at the repeat block." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apEvent }));
  Blockly.serialization.workspaces.load(program, workspace);
  workspace.scroll(0, -10);
  stage.demo(1800, (i) => workspace.getTopBlocks(true)[1]?.moveTo(new Blockly.utils.Coordinate(30 + (i % 2) * 60, 240)));

  return stage.dispose;
}
