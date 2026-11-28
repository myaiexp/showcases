// Tool#eventInterval: drag events keep firing on a timer, even when the mouse holds still
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Press and hold still: with an eventInterval the drag handler keeps firing, here growing a circle ring.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const tool = new Tool();
  tool.eventInterval = 60;
  let center = new paper.Point(0, 0);
  let rings = 0;
  tool.onMouseDown = (event: paper.ToolEvent) => {
    center = event.point;
    rings = 0;
  };
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    // Every interval tick draws another ring, whether or not the pointer moved.
    rings++;
    new Path.Circle({ center: event.point, radius: 6 + rings * 3, strokeColor: new Color({ hue: 180 + rings * 10, saturation: 0.7, brightness: 1 }), strokeWidth: 3 });
  };
  void center;
  slider(stage, 'eventInterval ms', 20, 400, 10, tool.eventInterval, (v) => (tool.eventInterval = v));
  button(stage, 'Clear', () => scope.project.activeLayer.removeChildren());

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let wipe = false;
    const down_tool = tool.onMouseDown;
    tool.onMouseDown = (e: paper.ToolEvent) => {
      if (wipe) {
        scope.project.activeLayer.removeChildren();
        wipe = false;
      }
      down_tool?.(e);
    };
    let n = 0;
    stage.repeat(async () => {
      wipe = true;
      const x = 130 + (n++ % 3) * 150;
      // Drag a little, then rest: the rings continue while the pointer is still.
      await ghost.drag([[x, 190], [x + 14, 206], [x + 14, 206], [x + 14, 206]], 1600);
    }, 500);
  }
  return stage.dispose;
};

export default mount;
