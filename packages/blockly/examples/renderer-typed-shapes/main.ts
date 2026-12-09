// A renderer whose shapeFor gives Number and String connections a square tab
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sample } from '../../shared/renderer-sample.ts';

const { line, point } = Blockly.utils.svgPaths;

class TypedConstants extends Blockly.blockRendering.ConstantProvider {
  RECT_TAB!: ReturnType<Blockly.blockRendering.ConstantProvider['makePuzzleTab']>;
  // init builds the shapes once; add ours beside the defaults.
  override init() {
    super.init();
    this.RECT_TAB = this.makeRectTab();
  }
  private makeRectTab() {
    const w = this.TAB_WIDTH;
    const h = this.TAB_HEIGHT;
    return {
      type: this.SHAPES.PUZZLE!,
      width: w,
      height: h,
      pathUp: line([point(-w, 0), point(0, -h), point(w, 0)]),
      pathDown: line([point(-w, 0), point(0, h), point(w, 0)]),
    };
  }
  // Called for every connection: choose the shape from its type and its check.
  override shapeFor(connection: Blockly.RenderedConnection) {
    if (connection.type === Blockly.ConnectionType.INPUT_VALUE || connection.type === Blockly.ConnectionType.OUTPUT_VALUE) {
      const check = connection.getCheck();
      if (check?.includes('Number') || check?.includes('String')) return this.RECT_TAB;
    }
    return super.shapeFor(connection);
  }
}
class TypedRenderer extends Blockly.blockRendering.Renderer {
  protected override makeConstants_() {
    return new TypedConstants();
  }
}
Blockly.blockRendering.register('rts_typed', TypedRenderer);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Number inputs and outputs are square; the Boolean one is still a puzzle tab.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, renderer: 'rts_typed', zoom: { startScale: stage.preview ? 0.9 : 1.2 } }));
  Blockly.serialization.workspaces.load(sample, workspace);
  const times = workspace.getAllBlocks().find((b) => b.type === 'controls_repeat_ext')!.getInputTargetBlock('TIMES')!;
  stage.demo(1200, (i) => times.setFieldValue(String(1 + (i % 9)), 'NUM'));
  return stage.dispose;
}
