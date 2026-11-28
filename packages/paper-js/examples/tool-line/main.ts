// A line tool: onMouseDown starts a two-point path, onMouseDrag drags its last segment
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Press, drag and release: each gesture makes one straight line.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  let path: paper.Path;
  const tool = new Tool();
  tool.onMouseDown = (event: paper.ToolEvent) => {
    path = new Path({ strokeColor: new Color({ hue: Math.random() * 360, saturation: 0.65, brightness: 1 }), strokeWidth: 5, strokeCap: 'round' });
    // Two segments at the same spot: the second one follows the mouse.
    path.add(event.point);
    path.add(event.point);
  };
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    path.lastSegment!.point = event.point;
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
      if (n % 5 === 0) wipe = true;
      const a = (n++ % 5) * 72 * (Math.PI / 180) + 0.4;
      const from: [number, number] = [280 + Math.cos(a) * 40, 200 + Math.sin(a) * 40];
      await ghost.drag([from, [280 + Math.cos(a) * 170, 200 + Math.sin(a) * 140]], 700);
    }, 200);
  }
  return stage.dispose;
};

export default mount;
