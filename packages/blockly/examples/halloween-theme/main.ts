// Block, category and component styles in one themed editor
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const apHalloween = Blockly.Theme.defineTheme('apHalloween', {
  name: 'apHalloween',
  base: Blockly.Themes.Classic,
  blockStyles: {
    logic_blocks: { colourPrimary: '#8b4513', colourSecondary: '#ff0000', colourTertiary: '#c5eaff' },
    loop_blocks: { colourPrimary: '#85e21f', colourSecondary: '#ff0000', colourTertiary: '#c5eaff' },
    text_blocks: { colourPrimary: '#fe9b13', colourSecondary: '#ff0000', colourTertiary: '#c5eaff' },
    math_blocks: { colourPrimary: '#5b67a5', colourSecondary: '#ff0000', colourTertiary: '#c5eaff' },
  },
  categoryStyles: {
    logic_category: { colour: '#8b4513' },
    loop_category: { colour: '#85e21f' },
    text_category: { colour: '#fe9b13' },
    math_category: { colour: '#5b67a5' },
  },
  componentStyles: {
    workspaceBackgroundColour: '#1e1e1e',
    toolboxBackgroundColour: 'blackBackground',
    toolboxForegroundColour: '#fff',
    flyoutBackgroundColour: '#252526',
    flyoutForegroundColour: '#ccc',
    flyoutOpacity: 1,
    scrollbarColour: '#797979',
    insertionMarkerColour: '#fff',
    insertionMarkerOpacity: 0.3,
    scrollbarOpacity: 0.4,
    cursorColour: '#d0d0d0',
  },
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Toggle the theme." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apHalloween }));
  Blockly.serialization.workspaces.load(program, workspace);
  const set = (on: boolean) => workspace.setTheme(on ? apHalloween : Blockly.Themes.Classic);
  stage.toggle('Halloween', { checked: true, onChange: set });
  stage.demo(2200, (i) => set(i % 2 === 1));

  return stage.dispose;
}
