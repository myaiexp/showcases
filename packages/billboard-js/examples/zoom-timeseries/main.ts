// Zoom by dates: chart.zoom(['2026-02-01', '2026-02-14'])
import bb, { bar, zoom } from 'billboard.js';
import { days, randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { x: 'day', columns: [['day', ...days(90, '2026-01-01')], ['orders', ...randInts(90, 20, 90, 3)]], type: bar() },
        axis: { x: { type: 'timeseries', tick: { fit: false, format: '%b %d', count: stage.preview ? 3 : 6 } } },
        zoom: { enabled: zoom() },
        legend: { show: false },
      }),
    );
    const ranges: [string, string][] = [['2026-02-01', '2026-02-14'], ['2026-03-01', '2026-03-10'], ['2026-01-01', '2026-03-31']];
    stage.every(1800, (i) => {
      chart.zoom(ranges[i % 3]!);
      stage.say(`chart.zoom(['${ranges[i % 3]![0]}', '${ranges[i % 3]![1]}'])`);
    });
    stage.button('zoom to February', { onClick: () => chart.zoom(['2026-02-01', '2026-02-28']) });
    stage.button('unzoom', { onClick: () => chart.unzoom() });
  },
  { hint: 'Wheel to zoom, or use the buttons' },
);
