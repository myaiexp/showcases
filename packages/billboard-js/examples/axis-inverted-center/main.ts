// Inverted and centered y axis: depth grows downward, zero sits in the middle
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const centered = (seed: number): number[] => walk(14, 0, 14, seed, -100);
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['delta', ...centered(2)]], type: areaSpline() },
      axis: { y: { inverted: true, center: 0 } },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['delta', ...centered(20 + i)]] }));
  stage.toggle('inverted', {
    checked: true,
    onChange: (on) => {
      chart.config('axis.y.inverted', on, true);
      stage.say(`axis.y.inverted: ${on}`);
    },
  });
  stage.say('axis.y.inverted: true, axis.y.center: 0');
});
