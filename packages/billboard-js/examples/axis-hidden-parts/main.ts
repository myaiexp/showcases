// Hiding axes: y tick text hidden, x tick marks hidden, toggles for whole axes
import bb, { spline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['trend', ...walk(14, 40, 12, 9)]], type: spline() },
      axis: {
        x: { tick: { show: false } },
        y: { tick: { text: { show: false } } },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['trend', ...walk(14, 40, 12, 90 + i)]] }));
  stage.toggle('y axis', { checked: true, onChange: (on) => chart.config('axis.y.show', on, true) });
  stage.toggle('x axis', { checked: true, onChange: (on) => chart.config('axis.x.show', on, true) });
  stage.say('x.tick.show: false hides marks, y.tick.text.show: false hides numbers');
});
