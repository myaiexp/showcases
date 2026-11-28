// Rectangle edges: left, right, top and bottom set one by one, width and height follow
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each edge moves on its own sine wave; width, height and the center are derived.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Rectangle, Group } = paper;

  const rect = new Rectangle(0, 0, 0, 0);
  const live = new Group();
  const text = readout(stage);

  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    rect.left = 120 + Math.sin(t * 1.1) * 50;
    rect.right = 440 + Math.sin(t * 0.8 + 1) * 60;
    rect.top = 90 + Math.sin(t * 1.4 + 2) * 40;
    rect.bottom = 310 + Math.sin(t * 0.9 + 3) * 50;
    live.removeChildren();
    live.addChild(new Path.Rectangle({ rectangle: rect, fillColor: { hue: 200 + rect.width / 3, saturation: 0.5, brightness: 0.55 }, strokeColor: '#ffffff', strokeWidth: 3 }));
    // Guide lines that extend each edge.
    const guide = (from: paper.Point, to: paper.Point, color: string): void => {
      live.addChild(new Path.Line({ from, to, strokeColor: color, strokeWidth: 2, dashArray: [5, 7] }));
    };
    guide(new paper.Point(rect.left, 0), new paper.Point(rect.left, 400), '#ff6fb5');
    guide(new paper.Point(rect.right, 0), new paper.Point(rect.right, 400), '#ff6fb5');
    guide(new paper.Point(0, rect.top), new paper.Point(560, rect.top), '#ffc857');
    guide(new paper.Point(0, rect.bottom), new paper.Point(560, rect.bottom), '#ffc857');
    if (text) text.textContent = `width ${rect.width.toFixed(0)}  height ${rect.height.toFixed(0)}  center ${rect.center.x.toFixed(0)}, ${rect.center.y.toFixed(0)}`;
  };
  return stage.dispose;
};

export default mount;
