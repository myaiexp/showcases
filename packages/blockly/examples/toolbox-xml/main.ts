// The toolbox as an XML string instead of JSON
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Open the categories." });
  const xml =
    '<xml>' +
    '<category name="Logic" categorystyle="logic_category"><block type="controls_if"></block><block type="logic_compare"></block></category>' +
    '<sep></sep>' +
    '<category name="Math" categorystyle="math_category"><block type="math_number"><field name="NUM">42</field></block><sep gap="40"></sep><block type="math_arithmetic"></block></category>' +
    '</xml>';
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: xml }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1400, (i) => tb.setSelectedItem(tb.getToolboxItems().filter((t) => t.isSelectable())[i % 2] ?? null));

  return stage.dispose;
}
