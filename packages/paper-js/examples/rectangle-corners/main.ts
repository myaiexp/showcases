// Rectangle corner and edge-center points: topLeft, rightCenter, bottomRight and center
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'A Rectangle exposes nine points; the dots are read from the rectangle each frame.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Rectangle, Group, Color } = paper;

  const rect = new Rectangle(0, 0, 0, 0);
  const live = new Group();

  scope.view.onFrame = (event: { time: number }) => {
    // Set size, then center: the tutorial's way to describe a rectangle.
    rect.size = [230 + Math.sin(event.time * 1.3) * 80, 140 + Math.cos(event.time * 1.7) * 50];
    rect.center = [280 + Math.sin(event.time * 0.7) * 40, 200];
    const points: [paper.Point, string][] = [
      [rect.topLeft, '#ff6fb5'],
      [rect.topCenter, '#ffc857'],
      [rect.topRight, '#ff6fb5'],
      [rect.rightCenter, '#ffc857'],
      [rect.bottomRight, '#ff6fb5'],
      [rect.bottomCenter, '#ffc857'],
      [rect.bottomLeft, '#ff6fb5'],
      [rect.leftCenter, '#ffc857'],
      [rect.center, '#ffffff'],
    ];
    live.removeChildren();
    live.addChild(new Path.Rectangle({ rectangle: rect, strokeColor: new Color('#5ad1ff'), strokeWidth: 4 }));
    for (const [p, color] of points) live.addChild(new Path.Circle({ center: p, radius: 9, fillColor: new Color(color) }));
  };
  return stage.dispose;
};

export default mount;
