// Item#opacity: overlapping circles fade from opaque to see-through
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The pink circle sits over the blue one; opacity decides how much of the blue shows through.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path } = paper;

  const base = new Path.Circle({ center: [210, 200], radius: 120, fillColor: '#5ad1ff', strokeColor: '#ffffff', strokeWidth: 8 });
  const top = new Path.Circle({ center: [350, 200], radius: 120, fillColor: '#ff6fb5', strokeColor: '#ffc857', strokeWidth: 8 });
  void base;
  let auto = true;
  scope.view.onFrame = (event: { time: number }) => {
    if (auto) top.opacity = 0.5 + Math.sin(event.time * 1.2) * 0.5;
  };
  slider(stage, 'opacity', 0, 1, 0.01, 1, (v) => {
    auto = false;
    top.opacity = v;
  }, (v) => v.toFixed(2));
  return stage.dispose;
};

export default mount;
