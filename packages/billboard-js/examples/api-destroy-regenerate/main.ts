// destroy() then generate() again on the same element
import bb, { bar, line, spline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const kinds = [
    { label: 'line', type: line() },
    { label: 'bar', type: bar() },
    { label: 'spline', type: spline() },
  ];
  const make = (k: number) =>
    stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['v', ...walk(10, 50, 10, 4 + k)]], type: kinds[k % 3]!.type },
        legend: { show: false },
      }),
    );
  let chart = make(0);
  let k = 0;
  const again = (): void => {
    chart.destroy();
    k++;
    chart = make(k);
    stage.say(`destroy(), then bb.generate(...) as ${kinds[k % 3]!.label}`);
  };
  stage.every(2200, again);
  stage.button('regenerate', { onClick: again });
  stage.say('chart.destroy() then bb.generate() again');
});
