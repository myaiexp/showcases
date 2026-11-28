// A many-legged creature chasing the mouse: a Tool's onMouseMove steers it, onFrame drags the body
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Move the mouse over the canvas: the head follows it.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Color, Tool } = paper;

  const links = 26;
  let gap = 11;
  // The spine: one point per link, each kept `gap` away from the one before it.
  const spine = new Path({ strokeColor: new Color('#9be7ff'), strokeWidth: 14, strokeCap: 'round', strokeJoin: 'round' });
  for (let i = 0; i < links; i++) spine.add(new Point(280 - i * gap, 200));
  spine.strokeProfile = [
    new paper.StrokeProfileStop({ offset: 0, width: 1.4 }),
    new paper.StrokeProfileStop({ offset: links * gap, width: 0.15 }),
  ];
  // Legs: a short open path on each side of every other link.
  const legs = Array.from({ length: links / 2 }, () =>
    new Path({ strokeColor: new Color('#5fb8ff'), strokeWidth: 2.5, strokeCap: 'round', segments: [[0, 0], [0, 0], [0, 0]] }),
  );
  legs.forEach((leg) => leg.sendToBack());
  const eye = new Path.Circle({ center: [280, 200], radius: 4, fillColor: new Color('#14202b') });

  let target = new Point(380, 160);
  const tool = new Tool();
  tool.onMouseMove = (event: paper.ToolEvent) => {
    target = event.point;
  };

  scope.view.onFrame = (event: { time: number }) => {
    const head = spine.firstSegment.point;
    head.x += (target.x - head.x) * 0.08;
    head.y += (target.y - head.y) * 0.08;
    for (let i = 1; i < links; i++) {
      const prev = spine.segments[i - 1]!.point;
      const seg = spine.segments[i]!;
      const toward = seg.point.subtract(prev);
      seg.point = prev.add(toward.normalize(gap));
    }
    spine.smooth({ type: 'continuous' });
    legs.forEach((leg, j) => {
      const at = Math.min((j * 2 + 1) * gap, spine.length - 0.01);
      const base = spine.getPointAt(at);
      const normal = spine.getNormalAt(at).multiply((j % 2 ? 1 : -1) * (18 - j));
      const swing = spine.getTangentAt(at).multiply(Math.sin(event.time * 10 + j) * 7);
      leg.segments[0]!.point = base.add(normal.multiply(1.3)).add(swing);
      leg.segments[1]!.point = base.add(normal.multiply(0.7)).subtract(swing.multiply(0.5));
      leg.segments[2]!.point = base.subtract(normal.multiply(1.3)).subtract(swing);
    });
    eye.position = head.add(spine.getNormalAt(0).multiply(5));
  };

  if (stage.preview) {
    // No mouse in a card: a ghost pointer wanders a loop and the tool hears it.
    const ghost = stage.ghost(scope.view);
    stage.repeat(() => ghost.hover([[100, 100], [460, 90], [480, 320], [280, 220], [90, 320], [100, 100]], 7000), 0);
  }
  slider(stage, 'link gap', 6, 18, 1, gap, (v) => (gap = v));
  return stage.dispose;
};

export default mount;
