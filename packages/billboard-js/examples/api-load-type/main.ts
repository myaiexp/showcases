// load({ types }): switch series between line, bar and area
import bb, { area, bar, line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['a', ...randInts(7, 20, 80, 1)], ['b', ...randInts(7, 10, 60, 2)]], type: line() },
      legend: { show: !stage.preview },
    }),
  );
  const steps = [
    { label: 'bar', apply: () => chart.load({ types: { a: bar(), b: bar() } }) },
    { label: 'area', apply: () => chart.load({ types: { a: area(), b: area() } }) },
    { label: 'mixed', apply: () => chart.load({ types: { a: bar(), b: line() } }) },
    { label: 'line', apply: () => chart.load({ types: { a: line(), b: line() } }) },
  ];
  const go = (i: number): void => {
    const s = steps[i % 4]!;
    s.apply();
    stage.say(`chart.load({ types: ... }) -> ${s.label}`);
  };
  stage.every(2000, go);
  for (const [i, s] of steps.entries()) stage.button(s.label, { onClick: () => go(i) });
  stage.say('chart.load({ types: { a: bar() } })');
});
