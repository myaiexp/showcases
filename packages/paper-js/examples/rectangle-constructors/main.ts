// Four ways to build the same Rectangle: point and size, numbers, two corners, an object
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'All four rectangles describe the same shape; each outline is drawn a little further out.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Size, Rectangle, Group, Color } = paper;

  const colors = ['#5ad1ff', '#ff6fb5', '#ffc857', '#7cf5c0'];
  readout(stage, 'blue (Point, Size) · pink (x, y, w, h) · amber (Point, Point) · green ({ x, y, width, height })');
  const live = new Group();

  scope.view.onFrame = (event: { time: number }) => {
    const w = 200 + Math.sin(event.time * 1.2) * 70;
    const h = 120 + Math.cos(event.time * 0.9) * 40;
    const x = 280 - w / 2;
    const y = 200 - h / 2;
    const rects = [
      new Rectangle(new Point(x, y), new Size(w, h)),
      new Rectangle(x, y, w, h),
      // Any two opposite corners work, here bottom-left and top-right.
      new Rectangle(new Point(x, y + h), new Point(x + w, y)),
      new Rectangle({ x, y, width: w, height: h }),
    ];
    live.removeChildren();
    rects.forEach((rect, i) => {
      const outline = new Path.Rectangle(rect.expand(i * 16 - 24));
      outline.strokeColor = new Color(colors[i]!);
      outline.strokeWidth = 4;
      live.addChild(outline);
    });
  };
  return stage.dispose;
};

export default mount;
