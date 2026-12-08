// Legend position: bottom, right, or inset inside the plot
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

type Pos = 'bottom' | 'right' | 'inset';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['north', ...walk(10, 50, 10, 1)],
          ['south', ...walk(10, 40, 10, 2)],
          ['east', ...walk(10, 30, 10, 3)],
        ],
        type: line(),
      },
      legend: { position: 'right' },
      point: { show: false },
    }),
  );
  const set = (p: Pos): void => {
    chart.config('legend.position', p, true);
    stage.say(`legend.position: '${p}'`);
  };
  stage.select<Pos>('position', {
    options: [
      { value: 'bottom', label: 'bottom' },
      { value: 'right', label: 'right' },
      { value: 'inset', label: 'inset' },
    ],
    value: 'right',
    onChange: set,
  });
  const order: Pos[] = ['right', 'inset', 'bottom'];
  if (stage.preview) stage.every(2400, (i) => set(order[i % 3]!));
  else stage.say("legend.position: 'right'");
});
