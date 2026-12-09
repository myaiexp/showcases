// A theme maps block style names to three colours each
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const apGreenhouse = Blockly.Theme.defineTheme('apGreenhouse', {
  name: 'apGreenhouse',
  base: Blockly.Themes.Classic,
  blockStyles: {
    logic_blocks: { colourPrimary: '#2e7d32', colourSecondary: '#a5d6a7', colourTertiary: '#c8e6c9' },
    loop_blocks: { colourPrimary: '#f9a825', colourSecondary: '#ffe082', colourTertiary: '#fff3c4' },
    text_blocks: { colourPrimary: '#6d4c41', colourSecondary: '#bcaaa4', colourTertiary: '#d7ccc8' },
    variable_blocks: { colourPrimary: '#00838f', colourSecondary: '#80deea', colourTertiary: '#b2ebf2' },
  },
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle between the custom and the default theme." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apGreenhouse }));
  Blockly.serialization.workspaces.load(program, workspace);
  const set = (custom: boolean) => workspace.setTheme(custom ? apGreenhouse : Blockly.Themes.Classic);
  stage.toggle('Greenhouse theme', { checked: true, onChange: set });
  stage.demo(2000, (i) => set(i % 2 === 1));

  return stage.dispose;
}
