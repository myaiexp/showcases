// Tooltip callbacks: logged as the tooltip opens and closes (the card drives show and hide by API)
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['a', ...walk(8, 40, 10, 1)], ['b', ...walk(8, 60, 10, 2)]], type: line() },
        tooltip: {
          onshow: (d) => stage.log(`onshow  index ${d[0]?.index}`),
          onshown: (d) => stage.log(`onshown values ${d.map((p) => p.value).join(', ')}`),
          onhide: () => stage.log('onhide'),
          onhidden: () => stage.log('onhidden'),
        },
        legend: { show: false },
      }),
    );
    stage.every(1200, (i) => (i % 2 === 0 ? chart.tooltip.show({ index: (i / 2) % 8 }) : chart.tooltip.hide()));
    stage.say('tooltip.onshow / onshown / onhide / onhidden');
  },
  { hint: 'Hover the chart: the log lists each callback' },
);
