// Hide legend items: legend.hide lists the ids left out of the legend
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['visible', ...walk(10, 50, 10, 1)],
          ['quiet', ...walk(10, 40, 10, 2)],
          ['secret', ...walk(10, 30, 10, 3)],
        ],
        type: line(),
      },
      legend: { hide: ['quiet', 'secret'] },
      point: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['quiet', ...walk(10, 40, 10, 20 + i)]] }));
  stage.toggle('legend.show', { checked: true, onChange: (on) => chart.config('legend.show', on, true) });
  stage.say("legend.hide: ['quiet', 'secret'], the lines stay on the chart");
});
