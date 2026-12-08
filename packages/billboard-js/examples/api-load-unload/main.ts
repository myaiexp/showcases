// load with unload: each step brings in a new series and drops the previous one
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['alpha', 'beta', 'gamma', 'delta'];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['stable', ...walk(10, 50, 6, 1)], [names[0]!, ...walk(10, 30, 8, 2)]], type: line() },
      legend: { show: !stage.preview },
    }),
  );
  let step = 0;
  const swap = (): void => {
    const prev = names[step % 4]!;
    step++;
    const next = names[step % 4]!;
    chart.load({
      columns: [[next, ...walk(10, 30 + 10 * (step % 3), 8, 10 + step)]],
      unload: [prev],
      done: () => stage.log(`load done: ${next} in, ${prev} out`),
    });
    stage.say(`chart.load({ columns: [['${next}', ...]], unload: ['${prev}'] })`);
  };
  stage.every(2000, swap);
  stage.button('swap', { onClick: swap });
  stage.say("chart.load({ columns, unload: ['alpha'], done })");
});
