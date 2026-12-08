// Point patterns: circle, rectangle, and two SVG strings (triangle, diamond)
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['a', ...walk(7, 70, 6, 1)],
          ['b', ...walk(7, 55, 6, 2)],
          ['c', ...walk(7, 40, 6, 3)],
          ['d', ...walk(7, 25, 6, 4)],
        ],
        type: line(),
      },
      point: {
        r: 5,
        pattern: ['circle', 'rectangle', "<polygon points='4 0 8 8 0 8'></polygon>", "<polygon points='4 0 8 4 4 8 0 4'></polygon>"],
      },
      legend: { show: !stage.preview, usePoint: true },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['a', ...walk(7, 70, 6, 10 + i)], ['c', ...walk(7, 40, 6, 20 + i)]] }));
  stage.say('point.pattern: [circle, rectangle, <polygon> strings]');
});
