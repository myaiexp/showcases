// Tool#maxDistance: long mouse moves are split into several drag events of at most that length
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Drag quickly: a small maxDistance caps every circle by splitting the move into more events.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const tool = new Tool();
  tool.maxDistance = 45;
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    new Path.Circle({ center: event.middlePoint, radius: event.delta.length / 2, fillColor: new Color({ hue: 300 - event.count * 5, saturation: 0.65, brightness: 1, alpha: 0.85 }) });
  };
  slider(stage, 'maxDistance', 5, 150, 1, tool.maxDistance, (v) => (tool.maxDistance = v));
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
      tool.maxDistance = [20, 50, 110][n++ % 3]!;
      // Few, far-apart points: the pointer jumps, the tool still splits it.
      const pts: [number, number][] = [[60, 300], [200, 110], [340, 300], [500, 110]];
      await ghost.drag(pts, 900);
    }, 600);
  }
  return stage.dispose;
};

export default mount;
