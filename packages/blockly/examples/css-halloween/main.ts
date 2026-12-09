// A CSS-only recolour of blocks and toolbox categories
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Open the categories; disable a block from its menu to see the pattern." });
  const cat = (name: string, cls: string, blocks: string[]) => ({
    kind: 'category', name, cssConfig: { row: `blocklyToolboxCategory ${cls}` }, contents: blocks.map((type) => ({ kind: 'block', type })),
  });
  const toolbox = { kind: 'categoryToolbox', contents: [
    cat('Logic', 'apLogic', ['controls_if', 'logic_compare']),
    cat('Loops', 'apLoop', ['controls_repeat_ext', 'controls_whileUntil']),
    cat('Text', 'apText', ['text', 'text_print']),
  ] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const tb = workspace.getToolbox()!;
  stage.demo(1400, (i) => tb.setSelectedItem(tb.getToolboxItems()[i % 3] ?? null));

  return stage.dispose;
}
