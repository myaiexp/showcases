// unload: remove one series, then bring it back
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cols = (): [string, ...number[]][] => [
    ['a', ...walk(10, 60, 8, 1)],
    ['b', ...walk(10, 40, 8, 2)],
    ['c', ...walk(10, 20, 8, 3)],
  ];
  const chart = stage.own(
    bb.generate({ bindto: stage.root, data: { columns: cols(), type: line() }, legend: { show: !stage.preview }, point: { show: false } }),
  );
  stage.every(1500, (i) => {
    if (i % 2 === 0) {
      chart.unload({ ids: ['b'] });
      stage.say("chart.unload({ ids: ['b'] })");
    } else {
      chart.load({ columns: [cols()[1]!] });
      stage.say("chart.load() brings 'b' back");
    }
  });
  stage.button("unload('b')", { onClick: () => chart.unload({ ids: ['b'] }) });
  stage.button('unload all', { onClick: () => chart.unload() });
  stage.button('reload', { onClick: () => chart.load({ columns: cols() }) });
  stage.say("chart.unload({ ids: ['b'] })");
});
