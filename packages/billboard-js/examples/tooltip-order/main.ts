// Tooltip order: rows sorted from the largest value to the smallest
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['alpha', ...walk(8, 20, 20, 1)],
          ['beta', ...walk(8, 50, 20, 2)],
          ['gamma', ...walk(8, 80, 20, 3)],
        ],
        type: line(),
      },
      tooltip: { order: 'desc' },
      legend: { show: false },
    }),
  );
  stage.select<string>('order', {
    options: [
      { value: 'desc', label: 'desc' },
      { value: 'asc', label: 'asc' },
      { value: '', label: 'data order' },
    ],
    value: 'desc',
    onChange: (o) => {
      chart.config('tooltip.order', o, true);
      stage.say(`tooltip.order: '${o}'`);
    },
  });
  stage.every(1000, (i) => chart.tooltip.show({ index: i % 8 }));
  stage.say("tooltip.order: 'desc'");
});
