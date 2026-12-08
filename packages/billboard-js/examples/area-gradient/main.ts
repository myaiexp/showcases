// area.linearGradient: true fades each area from its colour to transparent
import bb, { area } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: area(),
        columns: [
          ['visits', ...randInts(9, 40, 100, 1)],
          ['signups', ...randInts(9, 10, 50, 2)],
        ],
      },
      area: { linearGradient: true },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['visits', ...randInts(9, 40, 100, i + 3)], ['signups', ...randInts(9, 10, 50, i + 30)]] }));
  stage.say(stage.preview ? 'area.linearGradient: true' : 'area.linearGradient: true gives each area a fade from its colour at the line to transparent at the bottom.');
});
