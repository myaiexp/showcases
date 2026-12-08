// Grouped tooltip: all series at one x in a single tooltip
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['cpu', ...walk(10, 50, 10, 1)],
          ['mem', ...walk(10, 60, 10, 2)],
          ['disk', ...walk(10, 30, 10, 3)],
        ],
        type: line(),
      },
      tooltip: { grouped: true },
      legend: { show: false },
    }),
  );
  stage.every(1000, (i) => chart.tooltip.show({ index: i % 10 }));
  stage.toggle('grouped', {
    checked: true,
    onChange: (on) => {
      chart.config('tooltip.grouped', on, true);
      stage.say(`tooltip.grouped: ${on}`);
    },
  });
  stage.say('tooltip.grouped: true, one tooltip for all series');
});
