// Default theme: the stock billboard.css look on a light background
import bb, { areaSpline, bar, line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const data = (s: number) => [
      ['sales', ...walk(8, 60, 10, s)],
      ['costs', ...walk(8, 40, 8, s + 1)],
      ['margin', ...walk(8, 20, 6, s + 2)],
    ];
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: data(1), types: { sales: bar(), costs: areaSpline(), margin: line() } },
        axis: { y: { min: 0, max: 80, padding: 0, tick: { values: [0, 20, 40, 60, 80] } } },
        legend: { show: !stage.preview },
        tooltip: { grouped: true },
      }),
    );
    stage.every(1000, (i) => chart.tooltip.show({ index: i % 8 }));
    stage.every(3200, (i) => chart.load({ columns: data(10 + i * 3) }));
    stage.say('theme: default (billboard.css)');
  },
  { theme: 'default', frame: true },
);
