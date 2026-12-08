// grid API: threshold lines added and removed at runtime
import bb, { grid, line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...grid(),
      data: { columns: [['v', ...walk(14, 50, 10, 7)]], type: line() },
      legend: { show: false },
    }),
  );
  stage.every(1400, (i) => {
    const step = i % 4;
    if (step === 0) chart.ygrids.add([{ value: 70, text: 'high' }]);
    else if (step === 1) chart.xgrids.add([{ value: 6, text: 'deploy' }]);
    else if (step === 2) chart.ygrids.remove({ value: 70 });
    else chart.xgrids.remove({ value: 6 });
    stage.say(['ygrids.add({ value: 70 })', 'xgrids.add({ value: 6 })', 'ygrids.remove({ value: 70 })', 'xgrids.remove({ value: 6 })'][step]!);
  });
  stage.button('ygrids.add', { onClick: () => chart.ygrids.add([{ value: 30, text: 'low' }]) });
  stage.button('ygrids.remove', { onClick: () => chart.ygrids.remove() });
  stage.say('chart.ygrids.add([{ value: 70, text: "high" }])');
});
