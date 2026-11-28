// A brush from mouse vectors: points on both sides of the stroke, smoothed into a filled body
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Drag. The faster you move, the wider the brush: top and bottom points sit half a delta either side.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const tool = new Tool();
  tool.minDistance = 10;
  tool.maxDistance = 45;
  let path: paper.Path;

  tool.onMouseDown = (event: paper.ToolEvent) => {
    path = new Path({ fillColor: new Color({ hue: Math.random() * 360, saturation: 0.7, brightness: 1 }) });
    path.add(event.point);
  };
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    const step = event.delta.divide(2);
    step.angle += 90;
    const top = event.middlePoint.add(step);
    const bottom = event.middlePoint.subtract(step);
    path.add(top);
    path.insert(0, bottom);
    path.smooth();
  };
  tool.onMouseUp = (event: paper.ToolEvent) => {
    path.add(event.point);
    path.closed = true;
    path.smooth();
  };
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
      if (n++ % 3 === 0) wipe = true;
      const y = 100 + ((n - 1) % 3) * 100;
      // Uneven spacing makes the brush swell and thin.
      const pts: [number, number][] = Array.from({ length: 10 }, (_, i) => [50 + (i ** 1.3) * 22, y + Math.sin(i * 0.9 + n) * 40]);
      await ghost.drag(pts, 1400);
    }, 300);
  }
  return stage.dispose;
};

export default mount;
