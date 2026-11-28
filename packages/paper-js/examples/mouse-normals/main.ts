// Mouse vectors: event.delta rotated by 90 degrees gives a rung across the stroke
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each step rotates the drag vector by 90 degrees and shortens it to 8 units, making a rung across the path.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const tool = new Tool();
  tool.minDistance = 10;
  let path: paper.Path;
  tool.onMouseDown = (event: paper.ToolEvent) => {
    path = new Path({ strokeColor: '#566176', strokeWidth: 2 });
    path.add(event.point);
  };
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    path.add(event.point);
    // Copy the vector, turn it a quarter and give it a fixed length.
    const step = event.delta.clone();
    step.angle += 90;
    step.length = 8 + Math.min(event.delta.length, 30) / 2;
    new Path.Line({
      from: event.middlePoint.add(step),
      to: event.middlePoint.subtract(step),
      strokeColor: new Color({ hue: 180 + event.count * 7, saturation: 0.7, brightness: 1 }),
      strokeWidth: 3,
      strokeCap: 'round',
    });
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
      if (n++ % 2 === 0) wipe = true;
      const pts: [number, number][] = Array.from({ length: 12 }, (_, i) => [50 + i * 42, 200 + Math.sin(i * 0.6 + n) * 110]);
      await ghost.drag(pts, 1700);
    }, 400);
  }
  return stage.dispose;
};

export default mount;
