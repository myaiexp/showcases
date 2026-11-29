// fillCircle, strokeCircle, fillEllipse and strokeEllipse in one orrery
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PLANETS = [
  { orbit: 0.3, r: 5, color: '#ffb4a2', speed: 1.6 },
  { orbit: 0.5, r: 8, color: '#7fe7ff', speed: 1.0 },
  { orbit: 0.72, r: 7, color: '#b8f2a1', speed: 0.7 },
  { orbit: 0.95, r: 11, color: '#c8a2ff', speed: 0.45 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const context = cm.context2d({ width, height, dpr: stage.dpi });
  stage.show(context.canvas);
  const cx = width / 2;
  const cy = height / 2;
  const reach = width * 0.47; // the widest orbit radius
  const tilt = 0.38; // ellipses are flat: ry = rx * tilt

  stage.loop((t) => {
    context.fillStyle = '#0d0f14';
    context.fillRect(0, 0, width, height);

    // Orbits: stroked ellipses.
    context.strokeStyle = '#2f3646';
    context.lineWidth = 1;
    for (const p of PLANETS) cm.strokeEllipse(context, cx, cy, p.orbit * reach, p.orbit * reach * tilt);

    // Sun: a filled circle with two stroked halos.
    context.fillStyle = '#ffd166';
    cm.fillCircle(context, cx, cy, 16);
    context.strokeStyle = 'rgba(255, 209, 102, 0.45)';
    cm.strokeCircle(context, cx, cy, 22 + 2 * Math.sin(t * 3));
    context.strokeStyle = 'rgba(255, 209, 102, 0.2)';
    cm.strokeCircle(context, cx, cy, 30 + 3 * Math.sin(t * 3 + 1));

    // Planets: a filled ellipse shadow on the orbit plane, a filled circle above it.
    for (const p of PLANETS) {
      const a = t * p.speed;
      const x = cx + Math.cos(a) * p.orbit * reach;
      const y = cy + Math.sin(a) * p.orbit * reach * tilt;
      context.fillStyle = 'rgba(0, 0, 0, 0.5)';
      cm.fillEllipse(context, x, y + p.r * 1.4, p.r * 1.2, p.r * 0.4);
      context.fillStyle = p.color;
      cm.fillCircle(context, x, y, p.r);
    }
  });

  return stage.dispose;
};

export default mount;
