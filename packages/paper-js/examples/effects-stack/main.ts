// Effects: effects apply in order, so outline-then-offset and offset-then-outline differ
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Left: offset first, then outline (a thin ring around a grown star). Right: outline first, then offset (the whole stroke grows).' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const make = (cx: number, color: string): paper.Path => {
    const star = new Path.Star({ center: [cx, 200], points: 5, radius1: 40, radius2: 85 });
    star.strokeColor = new Color(color);
    star.strokeWidth = 8;
    star.strokeJoin = 'round';
    return star;
  };
  const a = make(150, '#ffd166');
  const b = make(410, '#7ee8c1');
  const grow = { type: 'offset', parameters: { distance: 24, join: 'round' } };
  a.addEffect(grow);
  a.addEffect({ type: 'outline' });
  b.addEffect({ type: 'outline' });
  b.addEffect(grow);
  let spinning = true;
  scope.view.onFrame = (event: { delta: number }) => {
    if (!spinning) return;
    a.rotate(event.delta * 20);
    b.rotate(event.delta * 20);
    a.strokeWidth = b.strokeWidth = 8 + Math.sin(performance.now() / 600) * 5;
  };
  checkbox(stage, 'animate', true, (v) => (spinning = v));
  return stage.dispose;
};

export default mount;
