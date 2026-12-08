// Tick inner and outer: tick marks pointing into the plot, no outer end marks
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['load', ...walk(12, 50, 15, 3)]], type: line() },
      axis: {
        x: { tick: { inner: true, outer: false } },
        y: { tick: { inner: true, outer: false } },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['load', ...walk(12, 50, 15, 30 + i)]] }));
  stage.say('tick.inner: true and tick.outer: false on both axes');
});
