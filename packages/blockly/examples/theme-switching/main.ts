// workspace.setTheme swaps the theme of a live workspace
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const apDusk = Blockly.Theme.defineTheme('apDusk', {
  name: 'apDusk',
  base: Blockly.Themes.Classic,
  blockStyles: { logic_blocks: { colourPrimary: '#5c6bc0', colourSecondary: '#9fa8da', colourTertiary: '#c5cae9' } },
  componentStyles: { workspaceBackgroundColour: '#23233a', toolboxBackgroundColour: '#171728' },
});
const apDawn = Blockly.Theme.defineTheme('apDawn', {
  name: 'apDawn',
  base: Blockly.Themes.Classic,
  blockStyles: { logic_blocks: { colourPrimary: '#ec407a', colourSecondary: '#f48fb1', colourTertiary: '#f8bbd0' } },
  componentStyles: { workspaceBackgroundColour: '#fff1ea', toolboxBackgroundColour: '#ffd9c7', toolboxForegroundColour: '#552' },
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Choose a theme." });
  const themes = { Dusk: apDusk, Dawn: apDawn, Classic: Blockly.Themes.Classic } as const;
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apDusk }));
  Blockly.serialization.workspaces.load(program, workspace);
  workspace.addChangeListener((e) => e.type === Blockly.Events.THEME_CHANGE && stage.log('theme: ' + workspace.getTheme().name));
  const names = Object.keys(themes) as (keyof typeof themes)[];
  const pick = (n: keyof typeof themes) => { workspace.setTheme(themes[n]); stage.say(n); };
  stage.select('Theme', { options: names.map((n) => ({ label: n, value: n })), value: 'Dusk', onChange: pick });
  stage.demo(1600, (i) => pick(names[(i + 1) % 3]!));

  return stage.dispose;
}
