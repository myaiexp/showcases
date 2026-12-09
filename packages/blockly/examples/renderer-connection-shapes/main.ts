// A custom renderer with new notch and tab shapes defined as SVG path pairs
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sample } from '../../shared/renderer-sample.ts';

const { line, point } = Blockly.utils.svgPaths;

class ShapeConstants extends Blockly.blockRendering.ConstantProvider {
  // A basic shape has a width, a height and two paths: each connection is drawn in both
  // directions around the block outline, so the second path is the first one reversed.
  protected override makeNotch() {
    const w = this.NOTCH_WIDTH;
    const h = this.NOTCH_HEIGHT;
    const right = [point(w / 2, h), point(w / 2, -h)]; // a triangle pointing down
    const left = [point(-w / 2, h), point(-w / 2, -h)];
    return { type: this.SHAPES.NOTCH!, width: w, height: h, pathLeft: line(right), pathRight: line(left) };
  }
  protected override makePuzzleTab() {
    const w = this.TAB_WIDTH;
    const h = this.TAB_HEIGHT;
    // A square tab: out, along, back.
    return {
      type: this.SHAPES.PUZZLE!,
      width: w,
      height: h,
      pathUp: line([point(-w, 0), point(0, -h), point(w, 0)]),
      pathDown: line([point(-w, 0), point(0, h), point(w, 0)]),
    };
  }
}
class ShapeRenderer extends Blockly.blockRendering.Renderer {
  protected override makeConstants_() {
    return new ShapeConstants();
  }
}
Blockly.blockRendering.register('rcs_shapes', ShapeRenderer);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 380, hint: 'Compare the tab and notch shapes with geras.' });
  let workspace: Blockly.WorkspaceSvg | null = null;
  let state: object = sample;
  const build = (renderer: string) => {
    if (workspace) {
      state = Blockly.serialization.workspaces.save(workspace);
      stage.drop(workspace);
      stage.root.replaceChildren();
    }
    workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, renderer, zoom: { startScale: stage.preview ? 0.9 : 1.2 } }));
    Blockly.serialization.workspaces.load(state, workspace);
    stage.say(`renderer: ${renderer}`);
  };
  build('rcs_shapes');
  const choices = ['rcs_shapes', 'geras'];
  stage.select('Renderer', { options: choices.map((c) => ({ label: c, value: c })), value: 'rcs_shapes', onChange: build });
  if (stage.preview) stage.every(2200, (i) => build(choices[(i + 1) % choices.length]!));
  return stage.dispose;
}
