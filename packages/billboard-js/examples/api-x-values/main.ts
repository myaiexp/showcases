// x() and xs(): move the points along the x axis by replacing their x values
import bb, { scatter } from 'billboard.js';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        x: 'x',
        columns: [['x', 1, 2, 3, 4, 5], ['v', 30, 55, 25, 70, 45]],
        type: scatter(),
      },
      point: { r: 7 },
      axis: { x: { min: 0, max: 12, padding: 0 } },
      legend: { show: false },
    }),
  );
  stage.every(1800, (i) => {
    const shift = (i % 3) * 3;
    chart.x([1 + shift, 2 + shift, 3 + shift, 4 + shift, 5 + shift]);
    stage.say(`chart.x([${1 + shift}, ${2 + shift}, ...])`);
  });
  stage.button('read x()', { onClick: () => stage.info(`chart.x() -> ${JSON.stringify(chart.x())}`) });
  stage.say('chart.x([1, 2, 3, 4, 5])');
});
