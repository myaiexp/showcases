// data.onclick / data.onover / data.onout: point events, logged below the chart
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['alpha', ...randInts(7, 30, 100, seed)],
    ['beta', ...randInts(7, 10, 70, seed + 9)],
  ];
  const label = (d: { id?: string; index?: number; value?: number | null }): string => d.id + ' #' + d.index + ' = ' + d.value;

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: sets(1),
        onclick: (d) => stage.log('click ' + label(d)),
        onover: (d) => stage.log('over  ' + label(d)),
        onout: (d) => stage.log('out   ' + label(d)),
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'data.onclick / onover / onout' : 'Move over the points and click them: each event arrives with { id, index, value }.');
});
