// Step size: y ticks every 15 units
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['units', ...randInts(8, 10, 58, 6)]], type: bar() },
      axis: { y: { tick: { stepSize: 15 } } },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['units', ...randInts(8, 10, 58, 60 + i)]] }));
  stage.slider('step', {
    min: 5,
    max: 30,
    step: 5,
    value: 15,
    onInput: (v) => {
      chart.config('axis.y.tick.stepSize', v, true);
      stage.say(`axis.y.tick.stepSize: ${v}`);
    },
  });
  stage.say('axis.y.tick.stepSize: 15');
});
