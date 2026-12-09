// componentStyles set background, toolbox, flyout and more
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const apPaper = Blockly.Theme.defineTheme('apPaper', {
  name: 'apPaper',
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#f6f1e4',
    toolboxBackgroundColour: '#3d3a33',
    toolboxForegroundColour: '#f6f1e4',
    flyoutBackgroundColour: '#e8dfc9',
    flyoutForegroundColour: '#3d3a33',
    flyoutOpacity: 0.95,
    scrollbarColour: '#8c8573',
    scrollbarOpacity: 0.6,
    insertionMarkerColour: '#000000',
    insertionMarkerOpacity: 0.3,
  },
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Open a category." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apPaper }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1300, (i) => tb.setSelectedItem(tb.getToolboxItems()[i % 4] ?? null));

  return stage.dispose;
}
