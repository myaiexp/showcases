// Color pattern: a four-colour palette for the whole chart
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['d1', 'd2', 'd3', 'd4'];
  const data = (s: number) => names.map((n, i) => [n, ...randInts(5, 10, 60, s + i)]);
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: data(1), type: bar(), colors: { d4: '#ffffff' } },
      color: { pattern: ['#f94144', '#f9c74f', '#43aa8b'] },
      legend: { show: !stage.preview },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: data(20 + i * 4) }));
  stage.say('color.pattern: red, yellow, green; data.colors sets d4 to white');
});
