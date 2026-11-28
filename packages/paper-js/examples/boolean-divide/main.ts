// Boolean: PathItem#divide cuts two shapes into every piece, and the pieces fly apart
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'divide() splits at the crossings. Each piece is a child of the result; here they are pushed outward.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point, Group } = paper;

  const a = new Path.Rectangle({ center: [280, 200], size: [200, 200], radius: 12 });
  const b = new Path.Star({ center: [280, 200], points: 4, radius1: 60, radius2: 140 });
  a.visible = b.visible = false;
  let spread = 14;
  const group = new Group();
  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    b.rotation = t * 12;
    b.position = new Point(280 + Math.cos(t * 0.5) * 45, 200 + Math.sin(t * 0.7) * 35);
    group.removeChildren();
    const result = a.divide(b, { insert: false });
    // A compound path paints all its children with one style, so each piece is copied out into the group.
    (result.children ?? [result]).forEach((piece, i) => {
      const copy = piece.clone({ insert: false });
      copy.translate(piece.bounds.center.subtract(new Point(280, 200)).normalize(spread * (1 + 0.4 * Math.sin(t * 2 + i))));
      copy.visible = true;
      copy.fillColor = new Color({ hue: (i * 47 + t * 20) % 360, saturation: 0.6, brightness: 1 });
      copy.strokeColor = new Color(0.07, 0.08, 0.1);
      copy.strokeWidth = 2;
      group.addChild(copy);
    });
  };
  slider(stage, 'spread', 0, 40, 1, spread, (v) => (spread = v));
  return stage.dispose;
};

export default mount;
