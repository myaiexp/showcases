// Force as single: two scatter series with their own x values share one tooltip when forceAsSingle is on
import bb, { scatter } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        xs: { a: 'a_x', b: 'b_x' },
        columns: [
          ['a_x', 1, 2, 3, 4, 5, 6],
          ['a', 12, 30, 22, 41, 35, 50],
          ['b_x', 1, 2, 3, 4, 5, 6],
          ['b', 40, 18, 33, 12, 28, 20],
        ],
        type: scatter(),
      },
      axis: { x: { forceAsSingle: true } },
      point: { r: 5 },
      legend: { show: false },
    }),
  );
  stage.every(1000, (i) => chart.tooltip.show({ x: (i % 6) + 1 }));
  stage.toggle('forceAsSingle', {
    checked: true,
    onChange: (on) => {
      chart.config('axis.x.forceAsSingle', on, true);
      stage.say(`axis.x.forceAsSingle: ${on}`);
    },
  });
  stage.say('axis.x.forceAsSingle: both series show in one tooltip per x');
});
