// Lifecycle callbacks: the order in which the chart reports its own construction and redraws
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const t0 = performance.now();
  const at = (): string => `${Math.round(performance.now() - t0)} ms`;
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['v', ...randInts(6, 10, 90, 2)]], type: bar() },
      onbeforeinit: () => stage.log(`onbeforeinit  ${at()}`),
      oninit: () => stage.log(`oninit        ${at()}`),
      onafterinit: () => stage.log(`onafterinit   ${at()}`),
      onrendered: () => stage.log(`onrendered    ${at()}`),
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['v', ...randInts(6, 10, 90, 20 + i)]] }));
  stage.say('onbeforeinit, oninit, onafterinit, onrendered');
});
