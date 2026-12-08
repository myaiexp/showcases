// donut.title: text in the hole; donut.width: ring thickness in px
import bb, { donut } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = ['web', 'mobile', 'api', 'batch'];
  const slices = (seed: number): (string | number)[][] => names.map((n, i) => [n, ...randInts(1, 10, 50, seed + i)]);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: donut(), columns: slices(1) },
      donut: { title: 'Traffic\nby source', width: stage.preview ? 18 : 36, label: { show: false } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: slices(i * 4 + 5) }));
  stage.say(stage.preview ? "donut.title: 'Traffic\\nby source'" : 'donut.title fills the hole (\\n breaks the line); donut.width makes the ring thinner or thicker.');
});
