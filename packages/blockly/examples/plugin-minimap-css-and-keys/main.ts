// The raw Minimap sized with CSS and a keyboard pan step
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import { Minimap } from '@blockly/workspace-minimap';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Tab to the minimap and press the arrow keys." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const minimap = new Minimap(workspace);
  minimap.init();
  minimap.setKeyboardPanStep(80);
  stage.say(`pan step ${minimap.getKeyboardPanStep()}px`);
  stage.onDispose(() => minimap.dispose());
  stage.demo(800, (i) => workspace.scroll(-30 * (i % 6), -20 * (i % 4)));

  return stage.dispose;
}
