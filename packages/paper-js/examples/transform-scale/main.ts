// Item#scale: by a factor, around a chosen center, and with separate x and y factors
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Three originals (outlined) and their scaled copies: about the center, about the top-right corner, and x and y differently.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Point } = paper;

  const cells = [90, 280, 470].map((cx) => ({ cx }));
  const originals = cells.map(({ cx }) => new Path.Star({ center: [cx, 200], points: 5, radius1: 66, radius2: 30, strokeColor: '#566176', strokeWidth: 3, dashArray: [5, 6] }));
  const live = new Group();
  const pins = new Group();

  scope.view.onFrame = (event: { time: number }) => {
    const k = 0.5 + (Math.sin(event.time * 1.1) + 1) * 0.35;
    live.removeChildren();
    pins.removeChildren();
    const copies = originals.map((o) => o.clone({ insert: false }) as paper.Path);
    copies[0]!.scale(k);
    // Scale around a point other than the center.
    copies[1]!.scale(k, originals[1]!.bounds.topRight);
    copies[2]!.scale(k, 2 - k);
    pins.addChild(new Path.Circle({ center: originals[1]!.bounds.topRight, radius: 6, fillColor: '#ffffff' }));
    pins.addChild(new Path.Circle({ center: new Point(90, 200), radius: 5, fillColor: '#ffffff' }));
    copies.forEach((c, i) => {
      c.fillColor = new paper.Color(['#5ad1ff', '#ff6fb5', '#ffc857'][i]!);
      c.fillColor.alpha = 0.8;
      live.addChild(c);
    });
  };
  return stage.dispose;
};

export default mount;
