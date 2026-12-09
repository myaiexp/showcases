// categoryStyles colour the toolbox rows through categorystyle
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const apHarbour = Blockly.Theme.defineTheme('apHarbour', {
  name: 'apHarbour',
  base: Blockly.Themes.Classic,
  categoryStyles: {
    logic_category: { colour: '#ef476f' },
    loop_category: { colour: '#ffd166' },
    math_category: { colour: '#06d6a0' },
    text_category: { colour: '#118ab2' },
    variable_category: { colour: '#c77dff' },
    procedure_category: { colour: '#f4a261' },
  },
});

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click through the categories." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, theme: apHarbour }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1300, (i) => tb.setSelectedItem(tb.getToolboxItems()[i % 6] ?? null));

  return stage.dispose;
}
