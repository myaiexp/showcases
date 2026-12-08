// Boost: useCssRule keeps 3,000 bars free of per-element inline colour styles
import bb, { bar } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const n = stage.preview ? 400 : 3000;
  const t0 = performance.now();
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['signal', ...walk(n, 50, 8, 3)]], type: bar() },
      boost: { useCssRule: true },
      axis: { x: { tick: { culling: { max: 6 } } } },
      transition: { duration: 0 },
      legend: { show: false },
    }),
  );
  stage.say(`boost.useCssRule: ${n.toLocaleString('en')} bars drawn in ${Math.round(performance.now() - t0)} ms`);
  stage.every(2400, (i) => chart.load({ columns: [['signal', ...walk(n, 50, 8, 30 + i)]] }));
});
