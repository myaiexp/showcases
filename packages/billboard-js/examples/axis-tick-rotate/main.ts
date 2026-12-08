// Tick text rotation: axis.x.tick.rotate tilts long category names 45 degrees
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'x',
        columns: [
          ['x', 'Mon morning', 'Tue noon', 'Wed late', 'Thu early', 'Fri evening', 'Sat night'],
          ['calls', ...randInts(6, 10, 60, 3)],
        ],
        type: bar(),
      },
      axis: { y: { tick: { count: 4 } }, x: { type: 'category', tick: { rotate: 45, multiline: false }, height: stage.preview ? 56 : 90 } },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['calls', ...randInts(6, 10, 60, 50 + i)]] }));
  stage.slider('rotate', {
    min: 0,
    max: 90,
    step: 5,
    value: 45,
    onInput: (v) => {
      chart.config('axis.x.tick.rotate', v, true);
      stage.say(`axis.x.tick.rotate: ${v}`);
    },
  });
  stage.say('axis.x.tick.rotate: 45 with axis.x.height making room');
});
