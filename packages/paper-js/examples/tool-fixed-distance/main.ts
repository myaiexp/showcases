// Tool#fixedDistance: minDistance and maxDistance at once, so every drag step has one length
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Whatever speed you drag at, every event moves exactly fixedDistance, so the circles are all alike.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const tool = new Tool();
  tool.fixedDistance = 40;
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    new Path.Circle({ center: event.middlePoint, radius: event.delta.length / 2, fillColor: new Color({ hue: 40 + event.count * 8, saturation: 0.7, brightness: 1, alpha: 0.9 }) });
  };
  slider(stage, 'fixedDistance', 8, 100, 1, tool.fixedDistance, (v) => (tool.fixedDistance = v));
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
      tool.fixedDistance = [24, 48][n++ % 2]!;
      const pts: [number, number][] = Array.from({ length: 6 }, (_, i) => [60 + i * 90, 200 + Math.sin(i * 1.2 + n) * 110]);
      await ghost.drag(pts, 900);
    }, 500);
  }
  return stage.dispose;
};

export default mount;
