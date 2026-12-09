// A link that moves keyboard focus straight into Blockly
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Tab to the link and press Enter." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const link = document.createElement('a');
  link.href = '#';
  link.textContent = 'Skip to the workspace';
  link.style.cssText = 'color:#8ecbff;font-size:13px';
  link.addEventListener('click', (e) => { e.preventDefault(); Blockly.getFocusManager().focusTree(workspace); }, { signal: stage.signal });
  stage.bar?.append(link);
  const report = () => stage.say(`focused tree: ${Blockly.getFocusManager().getFocusedTree() === workspace ? 'the workspace' : 'elsewhere'}`);
  stage.demo(400, report);
  stage.demo(2400, (i) => { if (i % 2 === 0) Blockly.getFocusManager().focusTree(workspace); else (document.activeElement as HTMLElement | null)?.blur(); });

  return stage.dispose;
}
