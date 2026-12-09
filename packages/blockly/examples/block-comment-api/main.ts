// getCommentText and setCommentText(null) read and remove comments
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Use the buttons to set and clear the comment." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const block = () => workspace.getTopBlocks(true)[0]!.getDescendants(true).find((b) => b.type === 'controls_if')!;
  const show = () => stage.say(`getCommentText() = ${JSON.stringify(block().getCommentText())}`);
  const set = (text: string | null) => { block().setCommentText(text); show(); };
  stage.button('Set', { onClick: () => set('Check the fan wiring first.') });
  stage.button('Clear', { onClick: () => set(null) });
  show();
  stage.demo(1500, (i) => set(i % 2 ? null : 'Check the fan wiring first.'));

  return stage.dispose;
}
