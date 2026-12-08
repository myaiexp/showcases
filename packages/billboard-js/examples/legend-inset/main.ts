// Legend inset: anchored top-right, two rows per column
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

type Anchor = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['alpha', ...walk(10, 30, 8, 4)],
          ['beta', ...walk(10, 50, 8, 5)],
          ['gamma', ...walk(10, 70, 8, 6)],
          ['delta', ...walk(10, 20, 8, 7)],
        ],
        type: areaSpline(),
      },
      legend: { position: 'inset', inset: { anchor: 'top-right', x: 10, y: 5, step: 2 } },
      point: { show: false },
    }),
  );
  const set = (a: Anchor): void => {
    chart.config('legend.inset', { anchor: a, x: 10, y: 5, step: 2 }, true);
    stage.say(`legend.inset.anchor: '${a}'`);
  };
  const anchors: Anchor[] = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
  stage.select<Anchor>('anchor', {
    options: anchors.map((a) => ({ value: a, label: a })),
    value: 'top-right',
    onChange: set,
  });
  if (stage.preview) stage.every(2200, (i) => set(anchors[i % 4]!));
  else stage.say("legend.inset: { anchor: 'top-right', step: 2 }");
});
