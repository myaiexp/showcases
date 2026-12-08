// Color on hover: the hovered bar turns orange, the rest keep their colour
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['units', ...randInts(7, 20, 90, 4)]], type: bar() },
      color: { onover: (d: { value: number }) => (d.value > 55 ? '#ff7a00' : '#ffd166') },
      legend: { show: false },
    }),
  );
  stage.every(900, (i) => chart.tooltip.show({ index: i % 7 }));
  stage.say('color.onover: (d) => d.value > 55 ? orange : yellow');
});
