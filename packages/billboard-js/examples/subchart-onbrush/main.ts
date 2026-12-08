// onbrush: the selected domain is logged as the brush moves
import bb, { areaSpline, subchart } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['v', ...walk(100, 50, 8, 6)]], type: areaSpline() },
        subchart: {
          show: subchart(),
          init: { range: [20, 50] },
          onbrush: (domain) => stage.log(`onbrush ${JSON.stringify(domain.map((v: unknown) => Math.round(Number(v))))}`),
        },
        axis: { y: { tick: { count: 3 } } },
        point: { show: false },
        legend: { show: false },
      }),
    );
    stage.every(1800, (i) => chart.subchart([(i % 4) * 20, (i % 4) * 20 + 30]));
    stage.say('subchart.onbrush(domain)');
  },
  { hint: 'Drag the brush and watch the log' },
);
