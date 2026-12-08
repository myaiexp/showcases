// Tooltip API: show by index or by x, hide on demand
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [['a', ...randInts(10, 10, 80, 1)], ['b', ...randInts(10, 10, 80, 2)]],
        type: bar(),
      },
      legend: { show: false },
    }),
  );
  stage.slider('index', {
    min: 0,
    max: 9,
    step: 1,
    value: 0,
    onInput: (v) => {
      chart.tooltip.show({ index: v });
      stage.say(`chart.tooltip.show({ index: ${v} })`);
    },
  });
  stage.button('hide', { onClick: () => chart.tooltip.hide() });
  stage.every(900, (i) => (i % 12 === 11 ? chart.tooltip.hide() : chart.tooltip.show({ index: i % 12 })));
  stage.say('chart.tooltip.show({ index }) / chart.tooltip.hide()');
});
