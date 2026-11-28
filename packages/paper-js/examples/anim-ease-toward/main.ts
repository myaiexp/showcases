// Moving toward a target: add a fraction of the remaining vector each frame
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Click to choose a new destination. Each frame the dot moves 1/20 of the vector still to travel, so it eases in.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Tool, Group } = paper;

  let destination = new Point(420, 120);
  const dot = new Path.Circle({ center: [100, 300], radius: 20, fillColor: '#5ad1ff' });
  const target = new Path.Circle({ center: destination, radius: 12, strokeColor: '#ffc857', strokeWidth: 4 });
  const trail = new Group();

  scope.view.onFrame = () => {
    const vector = destination.subtract(dot.position);
    dot.position = dot.position.add(vector.divide(20));
    target.position = destination;
    if (vector.length > 1.5) {
      const mark = new Path.Circle({ center: dot.position, radius: 4, fillColor: '#5ad1ff' });
      mark.opacity = 0.5;
      trail.addChild(mark);
    }
    // Old trail dots fade away.
    for (const m of trail.children.slice()) {
      m.opacity -= 0.015;
      if (m.opacity <= 0) m.remove();
    }
  };
  const tool = new Tool();
  tool.onMouseDown = (event: paper.ToolEvent) => {
    destination = event.point;
  };

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    const spots: [number, number][] = [[450, 110], [110, 120], [300, 320], [480, 290]];
    let n = 0;
    stage.repeat(() => ghost.click(spots[n++ % spots.length]!), 1100);
  }
  return stage.dispose;
};

export default mount;
