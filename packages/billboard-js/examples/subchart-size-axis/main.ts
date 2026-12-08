// Subchart size: a tall overview with handles and no x axis
import bb, { line, subchart } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['a', ...walk(100, 50, 8, 1)], ['b', ...walk(100, 40, 8, 2)]], type: line() },
        subchart: {
          show: subchart(),
          size: { height: stage.preview ? 40 : 90 },
          showHandle: true,
          axis: { x: { show: false } },
          init: { range: [30, 60] },
        },
        axis: { y: { tick: { count: 3 } } },
        point: { show: false },
        legend: { show: false },
      }),
    );
    stage.every(1800, (i) => chart.subchart([10 + (i % 4) * 20, 40 + (i % 4) * 20]));
    stage.say('subchart.size.height, showHandle: true, axis.x.show: false');
  },
  { hint: 'Drag the handles on the brush' },
);
