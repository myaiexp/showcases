// disabled: true greys out a block that cannot be dragged
import * as Blockly from 'blockly';
import { program } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Try to drag the greyed block." });
  const toolbox: Record<string, unknown> = { kind: 'flyoutToolbox', contents: [
    { kind: 'block', type: 'math_number' },
    { kind: 'block', type: 'math_arithmetic' },
    { kind: 'block', type: 'math_single', disabled: 'true' },
  ] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: toolbox as unknown as Blockly.utils.toolbox.ToolboxInfo }));
  Blockly.serialization.workspaces.load(program, workspace);
  const fw = workspace.getFlyout()!.getWorkspace();
  stage.demo(1500, (i) => {
    const sqrt = fw.getTopBlocks(true).find((b) => b.type === 'math_single');
    sqrt?.setDisabledReason(i % 2 === 1, 'toolbox demo');
    stage.say(i % 2 ? 'square root: disabled' : 'square root: enabled');
  });

  return stage.dispose;
}
