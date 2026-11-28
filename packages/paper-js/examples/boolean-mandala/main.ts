// Rings of petals combined with exclude, unite and subtract into one compound path per frame
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

type Op = 'exclude' | 'unite' | 'intersect' | 'subtract';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [400, 400],
    hint: 'Twelve petals, one ring turning against the other, combined into a single path with a boolean operation.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Color } = paper;

  const center = new Point(200, 200);
  let op: Op = 'exclude';
  let petals = 12;
  let result: paper.PathItem | null = null;

  /** One ellipse petal leaning out from the centre at `angle` degrees. */
  const petal = (angle: number, distance: number, size: number): paper.Path => {
    // insert: false keeps the inputs out of the layer: only the result is drawn.
    const p = new Path.Ellipse({ center: center.add([distance, 0]), radius: [size, size * 0.42], insert: false });
    p.rotate(angle, center);
    return p;
  };

  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    const inner = [];
    const outer = [];
    for (let i = 0; i < petals; i++) {
      const a = (360 / petals) * i;
      inner.push(petal(a + t * 18, 62, 70));
      outer.push(petal(a - t * 12 + 180 / petals, 118, 64));
    }
    const ring = new Path.Circle({ center, radius: 46 + Math.sin(t * 1.5) * 10, insert: false });
    // An array argument combines all of them at once.
    const next = ring[op](inner.concat(outer), { insert: false });
    next.fillColor = new Color({
      gradient: { stops: ['#ffe6a7', '#ff6f91', '#845ec2'], radial: true },
      origin: center,
      destination: center.add([180, 0]),
    });
    next.strokeColor = new Color(1, 1, 1, 0.6);
    next.strokeWidth = 1;
    result?.remove();
    result = next;
    scope.project.activeLayer.addChild(next);
  };

  select(stage, 'operation', ['exclude', 'unite', 'intersect', 'subtract'] as const, (v) => (op = v), op);
  slider(stage, 'petals', 3, 18, 1, petals, (v) => (petals = v));
  return stage.dispose;
};

export default mount;
