// The injection div carries the theme name for your own CSS
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const apNeon = Blockly.Theme.defineTheme('apNeon', {
  name: 'apNeon',
  base: Blockly.Themes.Classic,
  blockStyles: { logic_blocks: { colourPrimary: '#222', colourSecondary: '#333', colourTertiary: '#0ff' } },
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle the theme to add or remove the glow." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apNeon }));
  Blockly.serialization.workspaces.load(program, workspace);
  const set = (on: boolean) => { workspace.setTheme(on ? apNeon : Blockly.Themes.Classic); stage.say(workspace.getInjectionDiv().className.split(' ').find((c) => c.endsWith('-theme')) ?? ''); };
  stage.toggle('Neon theme', { checked: true, onChange: set });
  stage.demo(2000, (i) => set(i % 2 === 1));

  return stage.dispose;
}
