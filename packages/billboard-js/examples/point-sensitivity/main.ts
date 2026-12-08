// Point sensitivity: 'radius' makes big points easy to hit and small ones precise
import bb, { scatter } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: {
          x: 'x',
          columns: [
            ['x', 1, 2, 3, 4, 5, 6],
            ['size', 30, 55, 20, 70, 40, 60],
          ],
          type: scatter(),
        },
        tooltip: { grouped: false },
        point: { r: (d: { value: number }) => 3 + d.value / 8, sensitivity: 'radius' },
        legend: { show: false },
      }),
    );
    const set = (v: number | 'radius'): void => {
      chart.config('point.sensitivity', v, true);
      stage.say(`point.sensitivity: ${typeof v === 'number' ? v : `'${v}'`}`);
    };
    stage.select<number | 'radius'>('sensitivity', {
      options: [
        { value: 'radius', label: "'radius'" },
        { value: 3, label: '3 px' },
        { value: 30, label: '30 px' },
      ],
      value: 'radius',
      onChange: set,
    });
    stage.every(900, (i) => chart.tooltip.show({ data: { x: (i % 6) + 1, id: 'size', value: [30, 55, 20, 70, 40, 60][i % 6]! } }));
    stage.say("point.sensitivity: 'radius'");
  },
  { hint: 'Move the pointer near a point: the sensitivity decides how close you must be' },
);
