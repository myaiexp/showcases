// area.linearGradient: { x, y, stops }: a left-to-right gradient with three stops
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
          ['load', ...randInts(9, 30, 100, 1)],
          ['cache', ...randInts(9, 10, 60, 2)],
        ],
      },
      area: {
        linearGradient: {
          x: [0, 1], // x1 to x2: left to right
          y: [0, 0],
          stops: [
            [0, '#ff7a45', 0.9], // offset, colour, opacity
            [0.5, null, 0.5], // null: the series' own colour
            // a function gets the series id
            [1, (id: string) => (id === 'load' ? '#3ddc97' : '#b36bff'), 0.9],
          ],
        },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['load', ...randInts(9, 30, 100, i + 3)], ['cache', ...randInts(9, 10, 60, i + 30)]] }));
  stage.say(stage.preview ? 'linearGradient: { x, y, stops }' : 'A custom gradient: x [0, 1] runs it left to right; each stop is [offset, colour, opacity], with null or a function for the colour.');
});
