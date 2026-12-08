// Point radius: a function of the data point returns a bigger dot for a bigger value
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['reading', ...randInts(10, 5, 95, 3)]], type: line() },
      point: { r: (d: { value: number }) => 2 + d.value / 12 },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['reading', ...randInts(10, 5, 95, 30 + i)]] }));
  stage.say('point.r: (d) => 2 + d.value / 12');
});
