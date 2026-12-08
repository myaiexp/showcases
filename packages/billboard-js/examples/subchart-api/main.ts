// Subchart API: show, hide, toggle and reset the overview
import bb, { line, subchart } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['v', ...walk(80, 50, 8, 9)]], type: line() },
      subchart: { show: subchart(), init: { range: [10, 40] } },
      axis: { y: { tick: { count: 3 } } },
      point: { show: false },
      legend: { show: false },
    }),
  );
  stage.button('show', { onClick: () => chart.subchart.show() });
  stage.button('hide', { onClick: () => chart.subchart.hide() });
  stage.button('toggle', { onClick: () => chart.subchart.toggle() });
  stage.button('reset', { onClick: () => chart.subchart.reset() });
  stage.every(1500, (i) => {
    const step = i % 4;
    if (step === 0) chart.subchart.hide();
    else if (step === 1) chart.subchart.show();
    else if (step === 2) chart.subchart([30, 60]);
    else chart.subchart.reset();
  });
  stage.say('chart.subchart.show() / hide() / toggle() / reset()');
});
