// Path#simplify: a noisy hand-drawn line refitted with as few curves as the tolerance allows
import paper from 'paper';
import { seededParkMiller } from '@/random.ts';
import type { Mount } from '@/types.ts';
import { readout, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Pink dots are the raw points; the blue path is the simplified copy. A larger tolerance fits fewer curves.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Segment, Group } = paper;

  // Deterministic jitter so the line is the same on every visit.
  const next = seededParkMiller(3);
  const rand = (): number => next() - 0.5;
  const raw = Array.from({ length: 70 }, (_, i) => [40 + i * 7.4, 200 + Math.sin(i * 0.19) * 100 + Math.sin(i * 0.7) * 14 + rand() * 12] as const);

  const dots = new Group(raw.map(([x, y]) => new Path.Circle({ center: [x, y], radius: 3, fillColor: '#ff6fb5' })));
  void dots;
  const path = new Path({ strokeColor: '#5ad1ff', strokeWidth: 5, strokeCap: 'round' });
  const text = readout(stage);

  const fit = (tolerance: number): void => {
    path.segments = raw.map(([x, y]) => new Segment([x, y]));
    path.simplify(tolerance);
    if (text) text.textContent = `tolerance ${tolerance.toFixed(1)}: ${raw.length} points became ${path.segments.length} segments`;
  };
  fit(2.5);
  let auto = true;
  scope.view.onFrame = (event: { time: number }) => {
    if (auto) fit(1 + (Math.sin(event.time * 0.7) + 1) * 15);
  };
  slider(stage, 'tolerance', 0.5, 40, 0.5, 2.5, (v) => {
    auto = false;
    fit(v);
  });
  return stage.dispose;
};

export default mount;
