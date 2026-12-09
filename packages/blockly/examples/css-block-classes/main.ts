// BlockSvg.addClass and removeClass hook CSS onto single blocks
import * as Blockly from 'blockly';
import { program, toolbox } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Press the button to move the highlight." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox }));
  Blockly.serialization.workspaces.load(program, workspace);
  let i = 0;
  const move = () => {
    const blocks = workspace.getAllBlocks(true).filter((b) => !b.isShadow());
    blocks.forEach((b) => b.removeClass('apHot'));
    blocks[i++ % blocks.length]?.addClass('apHot');
  };
  move();
  stage.button('Next block', { onClick: move });
  stage.demo(1000, move);

  return stage.dispose;
}
