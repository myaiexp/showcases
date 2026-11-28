// Arrow keys draw: onKeyDown moves a point by a fixed step and extends the path
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Click the canvas to focus it, then use the arrow keys to steer the line.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Tool } = paper;

  const step = 26;
  const start = new Point(280, 200);
  let path: paper.Path;
  let head: paper.Path;
  const reset = (): void => {
    path?.remove();
    head?.remove();
    path = new Path({ strokeColor: '#ffc857', strokeWidth: 5, strokeJoin: 'round', strokeCap: 'round' });
    path.add(start);
    head = new Path.Circle({ center: start, radius: 9, fillColor: '#ffffff' });
  };
  reset();

  const moves: Record<string, [number, number]> = { left: [-step, 0], right: [step, 0], up: [0, -step], down: [0, step] };
  const tool = new Tool();
  tool.onKeyDown = (event: paper.KeyEvent) => {
    const move = moves[event.key];
    if (!move || !path.lastSegment) return;
    const next = path.lastSegment.point.add(move);
    // Keep the line on the canvas.
    if (next.x < 20 || next.x > 540 || next.y < 20 || next.y > 380) return;
    path.add(next);
    head.position = next;
  };
  button(stage, 'Clear', reset);

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    const route = ['right', 'right', 'down', 'down', 'left', 'left', 'left', 'up', 'up', 'up', 'right', 'right', 'right', 'right', 'down', 'down', 'down', 'down', 'left'];
    let n = 0;
    stage.repeat(async () => {
      if (n % route.length === 0) reset();
      ghost.key(route[n++ % route.length]!);
      await stage.wait(10);
    }, 330);
  }
  return stage.dispose;
};

export default mount;
