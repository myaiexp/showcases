// pie.outerRadius / pie.innerRadius per series id
import bb, { pie } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['apples', 'pears', 'plums', 'figs'];
  const slices = (seed: number): (string | number)[][] => names.map((n, i) => [n, ...randInts(1, 20, 40, seed + i)]);
  const reach = stage.preview ? 70 : 140;

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: pie(), columns: slices(1) },
      pie: {
        outerRadius: { apples: reach, pears: reach * 0.8, plums: reach * 0.65, figs: reach * 0.5 },
        innerRadius: { apples: reach * 0.3, pears: 0, plums: 0, figs: 0 },
        label: { show: false },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: slices(i * 4 + 5) }));
  stage.say(stage.preview ? 'outerRadius / innerRadius: { id: px }' : 'pie.outerRadius is set per series (a falling rose); pie.innerRadius cuts a hole in the first slice only.');
});
