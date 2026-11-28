// ToolEvent positions: downPoint, lastPoint, point and middlePoint during a drag
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Drag: pink is where you pressed, amber the previous event, white the current one, blue the point between the last two.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Group } = paper;

  const live = new Group();
  const trail = new Path({ strokeColor: '#2f3a4a', strokeWidth: 3 });
  const tool = new Tool();
  tool.minDistance = 30;
  tool.onMouseDown = () => trail.removeSegments();
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    trail.add(event.point);
    live.removeChildren();
    live.addChildren([
      new Path.Line({ from: event.downPoint, to: event.point, strokeColor: '#ff6fb5', strokeWidth: 2, dashArray: [6, 8] }),
      new Path.Line({ from: event.lastPoint, to: event.point, strokeColor: '#ffc857', strokeWidth: 4 }),
      new Path.Circle({ center: event.downPoint, radius: 12, fillColor: '#ff6fb5' }),
      new Path.Circle({ center: event.lastPoint, radius: 10, fillColor: '#ffc857' }),
      new Path.Circle({ center: event.middlePoint, radius: 8, fillColor: '#5ad1ff' }),
      new Path.Circle({ center: event.point, radius: 12, fillColor: '#ffffff' }),
    ]);
  };

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let n = 0;
    stage.repeat(async () => {
      const pts: [number, number][] = Array.from({ length: 9 }, (_, i) => [90 + i * 50, 200 + Math.sin(i * 0.8 + n++ * 0.1) * 100]);
      await ghost.drag(pts, 2200);
    }, 500);
  }
  return stage.dispose;
};

export default mount;
