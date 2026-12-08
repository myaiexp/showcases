// data.hide: series that start hidden; chart.toggle shows and hides them later
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: [
          ['alpha', ...randInts(7, 40, 100, 1)],
          ['beta', ...randInts(7, 20, 80, 2)],
          ['gamma', ...randInts(7, 10, 60, 3)],
        ],
        hide: ['beta', 'gamma'],
      },
      legend: { show: !stage.preview },
    }),
  );

  const order = ['beta', 'gamma'];
  stage.every(1600, (i) => chart.toggle(order[i % 2]!));
  stage.button('Toggle beta', { onClick: () => chart.toggle('beta') });
  stage.button('Toggle gamma', { onClick: () => chart.toggle('gamma') });
  stage.say(stage.preview ? "data.hide: ['beta', 'gamma']" : "beta and gamma start hidden (data.hide); chart.toggle() brings each in and out.");
});
