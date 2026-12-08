// data.xs: each series reads its x values from its own column
import bb, { scatter } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cloud = (seed: number): (string | number)[][] => [
    ['groupA_x', ...randInts(14, 10, 50, seed)],
    ['groupA', ...randInts(14, 20, 70, seed + 1)],
    ['groupB_x', ...randInts(10, 40, 90, seed + 2)],
    ['groupB', ...randInts(10, 40, 100, seed + 3)],
  ];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: scatter(),
        xs: { groupA: 'groupA_x', groupB: 'groupB_x' },
        columns: cloud(1),
      },
      axis: { x: { tick: { fit: false } } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: cloud(i * 4 + 5) }));
  stage.say(stage.preview ? "data.xs: { groupA: 'groupA_x', … }" : 'data.xs links each series to its own x column, so the two groups have different numbers of points at different x values.');
});
