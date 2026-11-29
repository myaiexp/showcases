// The function forms: each call returns a new vector (or a number) and changes neither input
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

interface Step {
  call: string;
  /** The vector result, drawn from the origin. */
  vec?: cm.Vec;
  /** A scalar result, printed. */
  value?: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const s = Math.min(width, height) / 420;
  const o = cm.vec(width / 2 - 40 * s, height / 2 + 50 * s);
  const fs = stage.preview ? 10 : 13;
  const steps = (a: cm.Vec, b: cm.Vec): Step[] => [
    { call: 'vecAdd(a, b)', vec: cm.vecAdd(a, b) },
    { call: 'vecSub(a, b)', vec: cm.vecSub(a, b) },
    { call: 'vecMult(a, 0.5)', vec: cm.vecMult(a, 0.5) },
    { call: 'vecDiv(a, 0.5)', vec: cm.vecDiv(a, 0.5) },
    { call: 'vecMag(a, 40)', vec: cm.vecMag(a, 40 * s) },
    { call: 'vecNorm(a)  (shown x60)', vec: cm.vecNorm(a).mult(60 * s) },
    { call: 'vecClamp(a, 50, 90)', vec: cm.vecClamp(a, 50 * s, 90 * s) },
    { call: 'vecMag(a)', value: cm.vecMag(a) },
    { call: 'vecDist(a, b)', value: cm.vecDist(a, b) },
    { call: 'vecDist2(a, b)', value: cm.vecDist2(a, b) },
    { call: 'vecDot(a, b)', value: cm.vecDot(a, b) },
    { call: 'vecCross(a, b)', value: cm.vecCross(a, b) },
    { call: 'vecAngle(a)', value: (cm.vecAngle(a) * 180) / Math.PI },
  ];
  const names = steps(cm.vec(1, 0), cm.vec(0, 1)).map((x) => x.call);
  let index = 0;
  let manual = false;
  const picker = select(stage, 'function', names, (v) => {
    index = names.indexOf(v);
    manual = true;
  });
  stage.every(1700, () => {
    if (manual) return;
    index = (index + 1) % names.length;
    if (picker) picker.value = names[index]!;
  });

  const draw = (from: cm.Vec, d: cm.Vec, stroke: string, w: number): void => {
    root.append(cm.link, { x: from.x, y: from.y, x1: from.x + d.x, y1: from.y + d.y, stroke, strokeWidth: w, strokeCap: 'round' });
    root.append(cm.circle, { x: from.x + d.x, y: from.y + d.y, r: w + 1, fill: stroke });
  };

  stage.loop((t) => {
    const a = cm.vecFromAngle(-0.5 + Math.sin(t * 0.6) * 0.5).mult(110 * s);
    const b = cm.vec(30 * s, -85 * s + Math.cos(t * 0.8) * 20 * s);
    const step = steps(a, b)[index]!;
    root.append(cm.clear, { fill: INK });
    draw(o, a, '#5eead4', 3);
    draw(o, b, '#7dd3fc', 3);
    root.append(cm.text, { text: 'a', x: o.x + a.x + 8, y: o.y + a.y, fill: '#5eead4', fontSize: fs, fontFamily: 'monospace' });
    root.append(cm.text, { text: 'b', x: o.x + b.x + 8, y: o.y + b.y, fill: '#7dd3fc', fontSize: fs, fontFamily: 'monospace' });
    if (step.vec) draw(o, step.vec, '#fcd34d', 5);
    if (step.call.startsWith('vecDist')) root.append(cm.link, { x: o.x + a.x, y: o.y + a.y, x1: o.x + b.x, y1: o.y + b.y, stroke: '#fcd34d', strokeWidth: 3 });
    const label = `cm.${step.call}${step.value !== undefined ? ` = ${step.value.toFixed(step.call.includes('Angle') ? 0 : 1)}${step.call.includes('Angle') ? ' deg' : ''}` : ''}`;
    root.append(cm.text, { text: label, x: 10, y: 20, fill: '#fcd34d', fontSize: fs + 1, fontFamily: 'monospace' });
    root.render();
  });

  return stage.dispose;
};

export default mount;
