// Static overview: a subchart without a brush that follows the pointer with a focus line
import bb, { areaSpline, grid, subchart } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        ...grid(),
        data: { columns: [['v', ...walk(60, 50, 9, 12)]], type: areaSpline() },
        subchart: { show: subchart(), brush: { enabled: false }, grid: { focus: { continuous: true } } },
        axis: { y: { tick: { count: 3 } } },
        point: { show: false },
        legend: { show: false },
      }),
    );
    stage.every(300, (i) => chart.tooltip.show({ index: i % 60 }));
    stage.say('subchart.brush.enabled: false with grid.focus.continuous');
  },
  { hint: 'Hover the main chart: the focus line runs down into the overview' },
);
