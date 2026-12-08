// data.labels: colors, backgroundColors and border
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [
    ['alpha', ...randInts(6, 60, 100, seed)],
    ['beta', ...randInts(6, 10, 50, seed + 9)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: sets(1),
        labels: {
          colors: '#ffffff',
          backgroundColors: { alpha: '#3e63dd', beta: '#d6409f' },
          border: { radius: 6, padding: '2 6', stroke: '#ffffff', strokeWidth: 1 },
        },
      },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'labels: { colors, backgroundColors, border }' : 'White label text on a per-series background, inside a rounded border box.');
});
