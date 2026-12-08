// Canvas direct theme keys: grid line width and region fill set without selectors
import bb, { area, canvas, grid, regions } from 'billboard.js/canvas';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        ...grid(),
        ...regions(),
        render: { mode: canvas() },
        canvas: {
          theme: {
            selectors: { '.bb-grid line': { stroke: '#445', 'stroke-width': 1 } },
            grid: { lineWidth: 2 },
            region: { fill: '#e76f51', opacity: 0.25 },
          },
        },
        data: { columns: [['v', ...walk(40, 50, 8, 7)]], type: area() },
        grid: { y: { show: true } },
        regions: [{ axis: 'x', start: 10, end: 18, label: { text: 'incident' } }],
        legend: { show: false },
        point: { show: false },
        transition: { duration: 0 },
      }),
    );
    stage.every(2200, (i) => chart.load({ columns: [['v', ...walk(40, 50, 8, 70 + i)]] }));
    stage.say('canvas.theme: { grid: { lineWidth: 2 }, region: { fill } }');
  },
  { frame: true },
);
