// Point focus only: no dots until one is focused
import bb, { spline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['wave', ...walk(12, 50, 12, 6)]], type: spline() },
      point: { r: 5, focus: { only: true } },
      legend: { show: false },
    }),
  );
  stage.every(900, (i) => chart.tooltip.show({ index: i % 12 }));
  stage.say('point.focus.only: true shows a dot only on the focused x');
});
