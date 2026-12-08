// Zoom and subchart together: the brush follows the wheel and the other way round
import bb, { bar, subchart, zoom } from 'billboard.js';
import { days, randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { x: 'day', columns: [['day', ...days(60, '2026-04-01')], ['sales', ...randInts(60, 10, 90, 4)]], type: bar() },
        axis: { y: { tick: { count: 3 } }, x: { type: 'timeseries', tick: { fit: false, format: '%b %d', count: stage.preview ? 3 : 6 } } },
        zoom: { enabled: zoom() },
        subchart: { show: subchart() },
        legend: { show: false },
      }),
    );
    const windows: [string, string][] = [['2026-04-10', '2026-04-25'], ['2026-05-05', '2026-05-20'], ['2026-04-01', '2026-05-30']];
    stage.every(1800, (i) => chart.zoom(windows[i % 3]!));
    stage.say('zoom.enabled + subchart.show: one range, two controls');
  },
  { hint: 'Wheel over the plot or drag the brush' },
);
