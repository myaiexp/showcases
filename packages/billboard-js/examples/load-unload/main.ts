// chart.load({ columns, unload }): swap series in and out of a live chart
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
          ['alpha', ...randInts(6, 20, 120, 1)],
          ['beta', ...randInts(6, 20, 120, 2)],
        ],
      },
      legend: { show: !stage.preview },
    }),
  );

  const show = (id: string, other: string, seed: number): void => {
    chart.load({ columns: [[id, ...randInts(6, 20, 120, seed)]], unload: [other] });
  };
  let n = 0;
  stage.every(2400, () => {
    n++;
    // Alternate: bring gamma in and drop alpha, then bring alpha back and drop gamma.
    if (n % 2) show('gamma', 'alpha', n);
    else show('alpha', 'gamma', n);
  });
  stage.button('Load gamma, unload alpha', { onClick: () => show('gamma', 'alpha', 9) });
  stage.button('Load alpha, unload gamma', { onClick: () => show('alpha', 'gamma', 10) });
  stage.say(stage.preview ? 'load({ columns, unload: [id] })' : 'chart.load() adds a series; unload lists the ids to remove in the same animation.');
});
