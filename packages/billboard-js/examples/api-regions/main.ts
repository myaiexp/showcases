// regions API: add a shaded span, then remove it by class
import bb, { line, regions } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...regions(),
      data: { columns: [['v', ...walk(20, 50, 10, 5)]], type: line() },
      legend: { show: false },
      point: { show: false },
    }),
  );
  stage.every(1500, (i) => {
    if (i % 3 === 0) {
      chart.regions.add({ axis: 'x', start: 3, end: 8, class: 'r-one', label: { text: 'A' } });
      stage.say("chart.regions.add({ axis: 'x', start: 3, end: 8, class: 'r-one' })");
    } else if (i % 3 === 1) {
      chart.regions.add({ axis: 'x', start: 12, end: 16, class: 'r-two', label: { text: 'B' } });
      stage.say("chart.regions.add({ ..., class: 'r-two' })");
    } else {
      chart.regions.remove({ classes: ['r-one', 'r-two'] });
      stage.say("chart.regions.remove({ classes: ['r-one', 'r-two'] })");
    }
  });
  stage.button('remove all', { onClick: () => chart.regions.remove() });
  stage.say("chart.regions.add({ axis: 'x', start, end, class })");
});
