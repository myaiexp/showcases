// ToolEvent velocity and elapsed: a pen that thins out the faster the pointer moves
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Slow strokes are thick and warm, fast ones thin and cool: event.velocity is in points per second.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const tool = new Tool();
  tool.minDistance = 4;
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    const speed = event.velocity.length;
    const slow = Math.max(0, Math.min(1, 1 - speed / 1400));
    new Path.Line({
      from: event.lastPoint,
      to: event.point,
      strokeColor: new Color({ hue: 200 - slow * 170, saturation: 0.75, brightness: 1 }),
      strokeWidth: 3 + slow * 26,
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
      wipe = true;
      // One stroke dwells in the middle (many close points), then dashes off.
      const pts: [number, number][] = Array.from({ length: 24 }, (_, i) => {
        const t = i / 23;
        const u = t < 0.6 ? t * 0.3 / 0.6 : 0.3 + (t - 0.6) * 0.7 / 0.4;
        return [60 + u * 440, 210 + Math.sin(u * 6 + n) * 90];
      });
      n++;
      await ghost.drag(pts, 2000);
    }, 500);
  }
  return stage.dispose;
};

export default mount;
