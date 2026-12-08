// Graph theme: strong axes and saturated series colours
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
      }),
    );
    stage.every(1000, (i) => chart.tooltip.show({ index: i % 8 }));
    stage.every(3200, (i) => chart.load({ columns: data(10 + i * 3) }));
    stage.say('theme: graph (theme/graph.css)');
  },
  { theme: 'graph', frame: true },
);
