// gauge.type: 'multi': one arc per series
import bb, { gauge } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const values = (seed: number): (string | number)[][] =>
    ['cpu', 'memory', 'disk'].map((n, i) => [n, randInts(1, 20, 95, seed + i)[0]!]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: gauge(), columns: values(1) },
      gauge: { type: 'multi', label: { format: (value: number) => `${value}%` } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2000, (i) => chart.load({ columns: values(i * 3 + 4) }));
  stage.say(stage.preview ? "gauge.type: 'multi'" : "gauge.type: 'multi' gives each series its own ring, outermost first.");
});
