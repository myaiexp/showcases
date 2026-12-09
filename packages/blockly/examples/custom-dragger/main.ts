// The plugins option replaces the Dragger class
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

/** The stock dragger, reporting each stage of a drag to a callback. */
let report: (text: string) => void = () => {};
class ReportingDragger extends Blockly.dragging.Dragger {
  override onDragStart(e?: PointerEvent | KeyboardEvent) {
    report('onDragStart');
    return super.onDragStart(e);
  }
  override onDrag(e: PointerEvent | KeyboardEvent | undefined, totalDelta: Blockly.utils.Coordinate) {
    report(`onDrag ${Math.round(totalDelta.x)}, ${Math.round(totalDelta.y)}`);
    super.onDrag(e, totalDelta);
  }
  override onDragEnd(e?: PointerEvent | KeyboardEvent) {
    report('onDragEnd');
    super.onDragEnd(e);
  }
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Drag any block and read the panel." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, plugins: { blockDragger: ReportingDragger } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const out = stage.code('Dragger calls', 240);
  const lines: string[] = [];
  report = (t) => { lines.unshift(t); lines.length = Math.min(lines.length, 14); out.textContent = lines.join('\n'); };
  stage.onDispose(() => { report = () => {}; });
  stage.demo(1800, () => {
    const block = workspace.getTopBlocks(true)[1]!;
    const d = new ReportingDragger(block);
    d.onDragStart();
    d.onDrag(undefined, new Blockly.utils.Coordinate(30, 20));
    d.onDrag(undefined, new Blockly.utils.Coordinate(60, 40));
    d.onDragEnd();
  });

  return stage.dispose;
}
