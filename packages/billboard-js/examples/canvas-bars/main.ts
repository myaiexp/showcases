// Canvas bars: thousands of bars on one canvas with a corner radius
import bb, { bar, canvas } from 'billboard.js/canvas';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const n = stage.preview ? 150 : 600;
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        render: { mode: canvas() },
        data: { columns: [['load', ...walk(n, 50, 9, 3)]], type: bar() },
        bar: { radius: 2, width: { ratio: 0.9 } },
        legend: { show: false },
        transition: { duration: 0 },
      }),
    );
    stage.every(2200, (i) => chart.load({ columns: [['load', ...walk(n, 50, 9, 20 + i)]] }));
    stage.say(`${n} bars, bar.radius: 2, render.mode: canvas()`);
  },
  { frame: true },
);
