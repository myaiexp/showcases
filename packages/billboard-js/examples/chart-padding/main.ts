// Chart padding: extra space on each side, adjustable
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['visits', ...randInts(7, 20, 90, 3)]], type: bar() },
      padding: { top: 20, right: 40, bottom: 10, left: 40 },
      legend: { show: false },
    }),
  );
  const edges = ['top', 'right', 'bottom', 'left'] as const;
  const pad = { top: 20, right: 40, bottom: 10, left: 40 };
  for (const e of edges) {
    stage.slider(e, {
      min: 0,
      max: 120,
      step: 10,
      value: pad[e],
      onInput: (v) => {
        chart.config(`padding.${e}`, v, true);
        stage.say(`padding.${e}: ${v}`);
      },
    });
  }
  if (stage.preview) {
    const steps = [[20, 40], [0, 0], [10, 90], [20, 40]] as const;
    stage.every(1600, (i) => {
      const [t, l] = steps[i % 4]!;
      chart.config('padding.top', t);
      chart.config('padding.left', l, true);
    });
  }
  stage.say('padding: { top: 20, right: 40, bottom: 10, left: 40 }');
});
