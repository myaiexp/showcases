// donut.label.line: labels outside the ring, joined by lines
import bb, { donut } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['web', 'mobile', 'api', 'batch'];
  const slices = (seed: number): (string | number)[][] => names.map((n, i) => [n, ...randInts(1, 15, 60, seed + i)]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: donut(), columns: slices(2) },
      // text: true writes the series id at the end of each connector.
      donut: { label: { line: { distance: 14, text: true } }, width: 22 },
      padding: { left: 24, right: 24 },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: slices(i * 4 + 6) }));
  stage.say(stage.preview ? 'donut.label.line: { distance, text: true }' : 'donut.label.line puts labels outside on connectors; text: true writes the series id there.');
});
