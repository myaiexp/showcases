// cm.pathContext: record moveTo/arc/quadraticCurveTo calls, draw them with cm.path
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const cx = width / 2;
  const cy = height / 2;
  const unit = Math.min(width, height) / 30;

  stage.loop((t) => {
    // A spiral of half circles: upper then lower half, a little wider each time. The context
    // joins the end of one arc to the start of the next with a straight step.
    const spiral = cm.pathContext();
    const turns = 12 + Math.round(Math.sin(t * 0.7) * 3);
    for (let k = 0; k < turns; k++) {
      const r = unit * (0.6 + k * 0.6);
      if (k === 0) spiral.moveTo(cx - r, cy);
      if (k % 2 === 0) spiral.arc(cx, cy, r, Math.PI, Math.PI * 2, false);
      else spiral.arc(cx, cy, r, 0, Math.PI, false);
    }
    // A ribbon of quadratic curves, bending with time.
    const ribbon = cm.pathContext();
    ribbon.moveTo(0, cy);
    for (let x = 0; x < width; x += 80) {
      ribbon.quadraticCurveTo(x + 40, cy + Math.sin(t * 1.5 + x * 0.02) * height * 0.4, x + 80, cy);
    }
    root.append(cm.clear, { fill: INK });
    root.append(cm.path, { d: () => ribbon.toArray(), stroke: '#7dd3fc', strokeWidth: 3, fill: 'transparent' });
    root.append(cm.path, { d: () => spiral.toArray(), stroke: '#f9a8d4', strokeWidth: 3, fill: 'transparent' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
