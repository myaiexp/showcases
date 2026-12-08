// Legend usePoint: the legend shows each series' own point shape
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['circles', ...walk(8, 60, 8, 1)],
          ['squares', ...walk(8, 40, 8, 2)],
          ['triangles', ...walk(8, 20, 8, 3)],
        ],
        type: line(),
      },
      point: { r: 5, pattern: ['circle', 'rectangle', '<polygon points="4 0 8 8 0 8"></polygon>'] },
      legend: { usePoint: true },
    }),
  );
  stage.every(2400, (i) =>
    chart.load({ columns: [['circles', ...walk(8, 60, 8, 10 + i)], ['squares', ...walk(8, 40, 8, 20 + i)]] }),
  );
  stage.say('legend.usePoint: true with point.pattern per series');
});
