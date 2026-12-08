// Point focus expand: the focused point grows to r 10
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['temp', ...walk(9, 20, 5, 4)]], type: line() },
      point: { r: 3, focus: { expand: { enabled: true, r: 10 } } },
      legend: { show: false },
    }),
  );
  stage.every(900, (i) => chart.tooltip.show({ index: i % 9 }));
  stage.toggle('expand', {
    checked: true,
    onChange: (on) => {
      chart.config('point.focus.expand.enabled', on, true);
      stage.say(`point.focus.expand.enabled: ${on}`);
    },
  });
  stage.say('point.focus.expand: { enabled: true, r: 10 }');
});
