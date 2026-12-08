// Transition duration: slow animated reloads, or none
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['v', ...randInts(7, 10, 90, 1)]], type: bar() },
      transition: { duration: 1400 },
      legend: { show: false },
    }),
  );
  stage.every(2600, (i) => chart.load({ columns: [['v', ...randInts(7, 10, 90, 10 + i)]] }));
  stage.slider('duration ms', {
    min: 0,
    max: 2000,
    step: 100,
    value: 1400,
    onInput: (v) => {
      chart.config('transition.duration', v);
      stage.say(`transition.duration: ${v}`);
    },
  });
  stage.say('transition.duration: 1400 ms on every load()');
});
