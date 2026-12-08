// Axis min, max and padding: a y range fixed to 0..100 with no padding
import bb, { area } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['cpu', ...walk(14, 40, 14, 5)]], type: area() },
      axis: {
        x: { padding: 0 },
        y: { min: 0, max: 100, padding: { top: 0, bottom: 0 } },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['cpu', ...walk(14, 40, 14, 50 + i)]] }));
  stage.slider('y max', {
    min: 60,
    max: 200,
    step: 10,
    value: 100,
    onInput: (v) => {
      chart.config('axis.y.max', v, true);
      stage.say(`axis.y.max: ${v}`);
    },
  });
  stage.say('axis.y min 0, max 100, padding 0; x.padding 0');
});
