// A custom renderer whose constants are overridden, switched live against geras
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sample } from '../../shared/renderer-sample.ts';

class ChunkyConstants extends Blockly.blockRendering.ConstantProvider {
  constructor() {
    super(); // sets every default first
    // Then override only what changes.
    this.NOTCH_WIDTH = 28;
    this.NOTCH_HEIGHT = 12;
    this.TAB_HEIGHT = 9;
    this.CORNER_RADIUS = 1;
    this.MIN_BLOCK_HEIGHT = 36;
  }
}
class ChunkyRenderer extends Blockly.blockRendering.Renderer {
  // The factory method that wires the new constants into the renderer.
  protected override makeConstants_() {
    return new ChunkyConstants();
  }
}
Blockly.blockRendering.register('rcc_chunky', ChunkyRenderer);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Switch renderer: the same blocks are drawn with different notches and tabs.' });
  let workspace: Blockly.WorkspaceSvg | null = null;
  let state: object = sample;
  const build = (renderer: string) => {
    if (workspace) {
      state = Blockly.serialization.workspaces.save(workspace);
      stage.drop(workspace);
      stage.root.replaceChildren();
    }
    workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, renderer, zoom: { startScale: stage.preview ? 0.9 : 1.1 } }));
    Blockly.serialization.workspaces.load(state, workspace);
    stage.say(`renderer: ${renderer}`);
  };
  build('geras');
  const choices = ['geras', 'rcc_chunky', 'thrasos'];
  stage.select('Renderer', { options: choices.map((c) => ({ label: c, value: c })), value: 'geras', onChange: build });
  if (stage.preview) stage.every(2200, (i) => build(choices[(i + 1) % choices.length]!));
  return stage.dispose;
}
