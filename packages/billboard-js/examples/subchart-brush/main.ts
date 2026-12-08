// Subchart brush: drag or resize the grey window to choose what the main chart shows
import bb, { areaSpline, subchart } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['v', ...walk(120, 50, 8, 8)]], type: areaSpline() },
        subchart: { show: subchart(), init: { range: [20, 50] } },
        axis: { y: { tick: { count: 3 } } },
        point: { show: false },
        legend: { show: false },
      }),
    );
    const ranges: [number, number][] = [[20, 50], [60, 100], [0, 119], [40, 70]];
    stage.every(1800, (i) => chart.subchart(ranges[i % 4]!));
    stage.say('subchart: { show: subchart(), init: { range: [20, 50] } }');
  },
  { hint: 'Drag the brush in the subchart' },
);
