// CSS classes for the top bar, delete icon and selection highlight
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Click a comment to select it; collapse it with the arrow." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const make = (text: string, x: number, y: number) => {
    const c = new Blockly.comments.RenderedWorkspaceComment(workspace);
    c.setText(text);
    c.setSize(new Blockly.utils.Size(200, 80));
    c.moveTo(new Blockly.utils.Coordinate(x, y));
    return c;
  };
  const a = make('Open comment, selected in turn.', 320, 20);
  const b = make('Collapsed comment shows a preview.', 320, 150);
  b.setCollapsed(true);
  stage.demo(1400, (i) => (i % 2 ? Blockly.common.setSelected(a) : Blockly.common.setSelected(b)));

  return stage.dispose;
}
