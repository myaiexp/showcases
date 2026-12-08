// flow with length 0: new points arrive from the right and nothing is removed
import bb, { flow, line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const ys = walk(60, 50, 8, 4);
  let k = 8;
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...flow(),
      data: { x: 'x', columns: [['x', ...ys.slice(0, k).map((_, i) => i)], ['v', ...ys.slice(0, k)]], type: line() },
      legend: { show: false },
      point: { show: false },
    }),
  );
  stage.every(900, () => {
    if (k >= 40) return;
    chart.flow({ columns: [['x', k], ['v', ys[k]!]], length: 0, duration: 600 });
    k++;
  });
  stage.say('chart.flow({ columns, length: 0 }) grows the series');
});
