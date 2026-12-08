// Rotated axes: axis.rotated true lays the x axis along the left edge
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'city',
        columns: [
          ['city', 'Oslo', 'Rome', 'Lima', 'Cairo', 'Pune'],
          ['rain', ...randInts(5, 20, 90, 8)],
        ],
        type: bar(),
      },
      axis: { rotated: true, x: { type: 'category' } },
      legend: { show: false },
    }),
  );
  const flip = (on: boolean): void => {
    chart.config('axis.rotated', on, true);
    stage.say(`axis.rotated: ${on}`);
  };
  stage.toggle('rotated', { checked: true, onChange: flip });
  if (stage.preview) stage.every(2600, (i) => flip(i % 2 === 1));
  else stage.say('axis.rotated: true');
});
