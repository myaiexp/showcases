// TextOverlap plugin: crowded data labels thinned out
import bb, { line } from 'billboard.js';
import TextOverlap from 'billboard.js/dist/plugin/billboardjs-plugin-textoverlap';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const n = 24;
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [['a', ...walk(n, 50, 6, 1)], ['b', ...walk(n, 50, 6, 2)]],
        type: line(),
        labels: true,
      },
      point: { r: 2 },
      legend: { show: false },
      plugins: [new TextOverlap({ extent: 8, area: 30 })],
    }),
  );
  stage.every(2600, (i) => chart.load({ columns: [['a', ...walk(n, 50, 6, 20 + i)], ['b', ...walk(n, 50, 6, 50 + i)]] }));
  stage.say('new TextOverlap({ extent: 8, area: 30 }): squeezed labels are hidden');
});
