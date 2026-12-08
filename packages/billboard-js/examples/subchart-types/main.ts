// Subchart type: a line main chart over a bar overview
import bb, { bar, line, subchart } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['v', ...walk(60, 50, 9, 3)]], type: line() },
        subchart: { show: subchart(), type: bar(), init: { range: [10, 30] } },
        axis: { y: { tick: { count: 3 } } },
        point: { show: false },
        legend: { show: false },
      }),
    );
    stage.every(1800, (i) => chart.subchart([(i % 4) * 15, (i % 4) * 15 + 20]));
    stage.say('subchart.type: bar() under a line chart');
  },
  { hint: 'Drag the brush in the overview' },
);
