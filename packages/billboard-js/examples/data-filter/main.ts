// data.filter: draw only the series the predicate accepts
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const sets = (seed: number): (string | number)[][] => [
    ['alpha', ...randInts(6, 40, 100, seed)],
    ['beta', ...randInts(6, 20, 80, seed + 9)],
    ['gamma', ...randInts(6, 10, 60, seed + 18)],
  ];
  // The filter runs once, on the data given to bb.generate. A later chart.load would add beta
  // back, so the cycle below only reloads the series the filter accepts.
  const visible = (seed: number): (string | number)[][] => sets(seed).filter((c) => c[0] !== 'beta');
  // The series arrives as { id, values }; the typings declare the callback without arguments.
  const notBeta = ((v: { id: string }) => v.id !== 'beta') as unknown as () => boolean;
  const make = (text: string, filter?: () => boolean) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text },
        data: { type: line(), columns: sets(1), filter },
        legend: { show: false },
      }),
    );
  const charts = [make('no filter'), make('id !== beta', notBeta)];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: visible(i + 2) });
  });
  stage.say(stage.preview ? 'data.filter: v => v.id !== "beta"' : 'Left: all three series. Right: data.filter drops beta when the chart is generated.');
});
