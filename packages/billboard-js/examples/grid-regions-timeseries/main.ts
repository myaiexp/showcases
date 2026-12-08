// Regions on a timeseries: the weekend shaded with date strings
import bb, { bar, regions } from 'billboard.js';
import { days, randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const dates = days(14, '2026-03-02');
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...regions(),
      data: { x: 'day', columns: [['day', ...dates], ['orders', ...randInts(14, 20, 80, 8)]], type: bar() },
      axis: { x: { type: 'timeseries', tick: { format: '%a %d', count: stage.preview ? 3 : 7 } } },
      regions: [
        { axis: 'x', start: '2026-03-07', end: '2026-03-09', label: { text: 'weekend' } },
        { axis: 'x', start: '2026-03-14', end: '2026-03-16' },
      ],
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['orders', ...randInts(14, 20, 80, 80 + i)]] }));
  stage.say("regions: [{ axis: 'x', start: '2026-03-07', end: '2026-03-09' }]");
});
