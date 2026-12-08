// data.axes setter: send a series to the right axis and back
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [['users', ...randInts(8, 10, 40, 1)], ['revenue', ...randInts(8, 3000, 9000, 2)]],
        axes: { users: 'y', revenue: 'y' },
        type: line(),
      },
      axis: { y2: { show: true } },
      legend: { show: !stage.preview },
    }),
  );
  stage.every(2200, (i) => {
    const axis = i % 2 === 0 ? 'y2' : 'y';
    chart.data.axes({ revenue: axis });
    stage.say(`chart.data.axes({ revenue: '${axis}' })`);
  });
  stage.say("chart.data.axes({ revenue: 'y2' })");
});
