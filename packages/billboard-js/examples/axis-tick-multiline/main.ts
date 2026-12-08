// Multiline tick text: axis.x.tick.width wraps long labels, "\n" breaks them by hand
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'x',
        columns: [
          ['x', 'Quarterly revenue growth', 'Customer support tickets', 'New\nsign-ups', 'Churn\nrate'],
          ['score', ...randInts(4, 30, 90, 9)],
        ],
        type: bar(),
      },
      axis: { x: { type: 'category', tick: { multiline: true, width: 70 }, height: 60 } },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['score', ...randInts(4, 30, 90, 70 + i)]] }));
  stage.say('axis.x.tick.multiline with tick.width: 70, and \\n for a manual break');
});
