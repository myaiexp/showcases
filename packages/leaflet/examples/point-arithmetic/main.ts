// Point add, subtract, multiplyBy and divideBy: each returns a new point
import { Point } from 'leaflet';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { animate, BLUE, createPlane, GREEN, gridLines, ORANGE, orbit } from '../../shared/plane.ts';

/** Each method's call, as run and as printed. */
const OPS = {
  add: { run: (a: Point, b: Point) => a.add(b), code: 'a.add(b)' },
  subtract: { run: (a: Point, b: Point) => b.subtract(a), code: 'b.subtract(a)' },
  multiplyBy: { run: (a: Point) => a.multiplyBy(2), code: 'a.multiplyBy(2)' },
  divideBy: { run: (_a: Point, b: Point) => b.divideBy(2), code: 'b.divideBy(2)' },
};
type Op = keyof typeof OPS;
const ops = Object.keys(OPS) as Op[];
const VIEW = [-20, -20, 260, 210] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The blue point a and green point b are fixed unless you move them. Each method returns a new point and leaves a and b as they were; y grows downward, as on the screen.' });
  const plane = createPlane(stage, VIEW);
  gridLines(plane.base, VIEW, 20);

  let op: Op = 'add';
  let a = new Point(60, 40);
  let b = new Point(100, 90);
  const draw = (): void => {
    plane.clear();
    const d = plane.live;
    const { run, code } = OPS[op];
    const result = run(a, b);
    const origin = new Point(0, 0);
    d.arrow(origin, a, { stroke: BLUE, width: 2 });
    d.arrow(origin, b, { stroke: GREEN, width: 2 });
    if (op === 'subtract') d.arrow(a, b, { stroke: ORANGE, width: 1.5, dash: '4 3' });
    d.arrow(origin, result, { stroke: ORANGE, width: 2.5 });
    d.dot(result, { fill: ORANGE, r: 4 });
    d.text(a, ` a ${a.toString()}`, { fill: BLUE });
    d.text(b, ` b ${b.toString()}`, { fill: GREEN });
    d.text({ x: result.x, y: result.y + 14 }, `${code} = ${result.toString()}`, { fill: ORANGE, anchor: result.x > 150 ? 'end' : 'start' });
    stage.say(`${code} = ${result.toString()}`);
  };

  stage.select('Method', ops.map((v) => ({ value: v, label: v })), op, (v) => { op = v; draw(); });
  stage.slider('b.x', 0, 200, 5, b.x, (v) => { b = new Point(v, b.y); draw(); });
  stage.slider('b.y', 0, 160, 5, b.y, (v) => { b = new Point(b.x, v); draw(); });
  draw();

  if (stage.preview) {
    animate(stage, (t) => {
      const p = orbit(100, 80, 40, 30, t);
      b = new Point(Math.round(p.x), Math.round(p.y));
      op = ops[Math.floor(t / 3.5) % ops.length] as Op;
      draw();
    });
  }
  return () => stage.dispose();
};

export default mount;
