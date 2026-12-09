// Most used and recently used categories fill themselves
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import * as SuggestedBlocks from '@blockly/suggested-blocks';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag a few blocks, then open Most Used." });
  const tb = { kind: 'categoryToolbox', contents: [
    { kind: 'category', name: 'Blocks', colour: '210', contents: [{ kind: 'block', type: 'text_print' }, { kind: 'block', type: 'controls_if' }, { kind: 'block', type: 'math_number' }, { kind: 'block', type: 'logic_compare' }] },
    { kind: 'category', name: 'Most used', colour: '30', custom: 'MOST_USED' },
    { kind: 'category', name: 'Recently used', colour: '330', custom: 'RECENTLY_USED' },
  ] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: tb as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  SuggestedBlocks.init(workspace, 4);
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [] } }, workspace);
  const types = ['text_print', 'text_print', 'controls_if', 'math_number', 'text_print', 'logic_compare'];
  const toolbox = workspace.getToolbox()!;
  stage.demo(1100, (i) => {
    Blockly.serialization.blocks.append({ type: types[i % types.length]!, x: 280 + (i % 4) * 20, y: 20 + (i % 6) * 40 }, workspace);
    toolbox.setSelectedItem(toolbox.getToolboxItems()[1 + (i % 2)] ?? null);
  });

  return stage.dispose;
}
