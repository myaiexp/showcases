// The flyout has its own workspace and its own event stream
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Change a number in the flyout blocks." });
  const tb = { kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'math_number', fields: { NUM: 5 } }, { kind: 'block', type: 'logic_boolean' }] };
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox: tb as Blockly.utils.toolbox.ToolboxInfo }));
  const out = stage.code('Events', 280);
  const lines: string[] = [];
  const note = (text: string) => { lines.unshift(text); lines.length = Math.min(lines.length, 12); out.textContent = lines.join('\n'); };
  workspace.getFlyout()!.getWorkspace().addChangeListener((e) => { if (!e.isUiEvent) note(`flyout: ${e.type}`); });
  workspace.addChangeListener((e) => { if (!e.isUiEvent) note(`main: ${e.type}`); });
  let n = 0;
  stage.demo(1100, () => workspace.getFlyout()!.getWorkspace().getTopBlocks(true)[0]?.setFieldValue(String(++n), 'NUM'));

  return stage.dispose;
}
