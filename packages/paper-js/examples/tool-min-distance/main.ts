// Tool#minDistance: drag events wait until the mouse has moved at least this far
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Drag: with a large minDistance there are fewer events, so fewer and bigger circles.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const tool = new Tool();
  tool.minDistance = 10;
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    new Path.Circle({ center: event.middlePoint, radius: event.delta.length / 2, fillColor: new Color({ hue: 170 + event.count * 6, saturation: 0.7, brightness: 1, alpha: 0.85 }) });
  };
  slider(stage, 'minDistance', 1, 80, 1, tool.minDistance, (v) => (tool.minDistance = v));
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
      tool.minDistance = [8, 30, 60][n++ % 3]!;
      const pts: [number, number][] = Array.from({ length: 12 }, (_, i) => [50 + i * 44, 200 + Math.sin(i * 0.7 + n) * 110]);
      await ghost.drag(pts, 1500);
    }, 600);
  }
  return stage.dispose;
};

export default mount;
