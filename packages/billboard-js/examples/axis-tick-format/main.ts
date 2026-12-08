// Tick format: functions that turn tick values into currency and week labels
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['revenue', ...walk(10, 4000, 900, 2, 500)]], type: areaSpline() },
      axis: {
        x: { tick: { format: (x: number | Date) => `W${Number(x) + 1}` } },
        y: { tick: { format: (v: number) => `$${(v / 1000).toFixed(1)}k` } },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['revenue', ...walk(10, 4000, 900, 40 + i, 500)]] }));
  stage.say("y.tick.format: $1.5k, x.tick.format: 'W3'");
});
