// show / hide / toggle: series on and off, legend following with withLegend
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [['a', ...walk(10, 60, 8, 1)], ['b', ...walk(10, 40, 8, 2)], ['c', ...walk(10, 20, 8, 3)]],
        type: line(),
      },
      legend: { show: true },
      point: { show: false },
    }),
  );
  stage.every(1300, (i) => {
    const id = ['a', 'b', 'c'][i % 3]!;
    chart.toggle(id, { withLegend: true });
    stage.say(`chart.toggle('${id}', { withLegend: true })`);
  });
  for (const id of ['a', 'b', 'c']) stage.button(`toggle ${id}`, { onClick: () => chart.toggle(id, { withLegend: true }) });
  stage.button('hide all', { onClick: () => chart.hide(undefined, { withLegend: true }) });
  stage.button('show all', { onClick: () => chart.show(undefined, { withLegend: true }) });
  stage.say('chart.toggle(id, { withLegend: true })');
});
