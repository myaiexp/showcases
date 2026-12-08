// Tick fit: with fit false the x ticks are evenly spaced, not tied to the data points
import bb, { line } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'x',
        columns: [
          ['x', 1, 2, 4, 8, 9, 10, 20, 50],
          ['signal', 20, 45, 30, 70, 55, 62, 40, 80],
        ],
        type: line(),
      },
      axis: { x: { tick: { fit: false, count: 6 } } },
      legend: { show: false },
    }),
  );
  stage.toggle('fit', {
    checked: false,
    onChange: (on) => {
      chart.config('axis.x.tick.fit', on, true);
      stage.say(`axis.x.tick.fit: ${on}`);
    },
  });
  if (stage.preview) stage.every(2400, (i) => chart.config('axis.x.tick.fit', i % 2 === 1, true));
  stage.say('axis.x.tick.fit: false spaces ticks evenly, not on each point');
});
