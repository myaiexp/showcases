// Tooltip contents function: a small custom card built from the data points
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['in', ...walk(10, 60, 10, 1)],
          ['out', ...walk(10, 40, 10, 2)],
        ],
        type: areaSpline(),
      },
      tooltip: {
        contents(d, defaultTitleFormat, defaultValueFormat, color) {
          const rows = d
            .map(
              (p) =>
                `<tr><td style="color:${color(p)}">${p.id}</td><td style="text-align:right;padding-left:12px">${defaultValueFormat(p.value ?? 0, 0, p.id)}</td></tr>`,
            )
            .join('');
          const total = d.reduce((s, p) => s + (p.value ?? 0), 0);
          return `<table class="bb-tooltip"><tr><th colspan="2">Hour ${defaultTitleFormat(d[0]!.x)}</th></tr>${rows}<tr><td>total</td><td style="text-align:right">${total.toFixed(0)}</td></tr></table>`;
        },
      },
      legend: { show: false },
      point: { show: false },
    }),
  );
  stage.every(1000, (i) => chart.tooltip.show({ index: i % 10 }));
  stage.say('tooltip.contents(d, titleFormat, valueFormat, color) returns HTML');
});
